const db = require("../db");
const {
  generateOrderReference,
  generateSellerOrderReference,
} = require("./orderReferenceService");

const normalizeDeliveryMode = (value) =>
  value === "livraison" ? "livraison" : "retrait";

const normalizePaymentMode = (value) => {
  if (value === "en_ligne") return "en_ligne";
  if (value === "main_propre") return "main_propre";
  return null;
};

const normalizeCurrency = (value) => {
  if (value === null || value === undefined) return null;
  const numeric = Number(value);
  return Number.isFinite(numeric) ? Number(numeric.toFixed(2)) : null;
};

const fetchSellerShippingSettings = async (sellerIds, client) => {
  if (!Array.isArray(sellerIds) || sellerIds.length === 0) {
    return new Map();
  }

  const { rows } = await client.query(
    `
    SELECT user_id,
           shipping_price,
           free_shipping_threshold,
           payment_in_person,
           payment_online
    FROM sellers
    WHERE user_id = ANY($1)
    `,
    [sellerIds]
  );

  return new Map(
    rows.map((row) => [
      Number(row.user_id),
      {
        shippingPrice: Math.max(0, Number(row.shipping_price ?? 0)),
        freeShippingThreshold: normalizeCurrency(row.free_shipping_threshold),
        paymentInPerson: Boolean(row.payment_in_person),
        paymentOnline: Boolean(row.payment_online),
      },
    ])
  );
};

const calculateSellerShippingPrice = ({
  hasShippableItems,
  subtotalProducts,
  sellerSettings,
}) => {
  // Shipping is charged once per seller based on shippable items only.
  // - No shippable items => no shipping fee.
  // - Free shipping applies once the seller threshold is reached.
  if (!hasShippableItems) return 0;

  const freeThreshold = sellerSettings?.freeShippingThreshold ?? null;
  if (freeThreshold !== null && subtotalProducts >= freeThreshold) {
    return 0;
  }

  return Math.max(0, Number(sellerSettings?.shippingPrice ?? 0));
};

const buildItemPayload = ({ item, variant, unitPriceOverride }) => ({
  variantId: Number(variant.variant_id),
  listingId: Number(variant.listing_id),
  listingTitle: variant.title,
  listingReferenceCode: variant.reference_code ?? null,
  sellerId: Number(variant.seller_id),
  quantity: Number(item.quantity),
  unitPrice: Number(unitPriceOverride ?? variant.price),
  totalPrice: Number(
    (Number(unitPriceOverride ?? variant.price) * Number(item.quantity)).toFixed(2)
  ),
  color: variant.variant_color_id
    ? {
        id: variant.variant_color_id,
        name: variant.variant_color_name,
        hex_code: variant.variant_color_hex_code,
      }
    : null,
  size: variant.variant_size ?? null,
});

const resolveSellerDelivery = ({
  sellerId,
  entries,
  deliveryModes,
  deliveryAddresses,
  deliveryPhones,
}) => {
  let mode = "retrait";
  let address = null;
  let phone = null;

  for (const entry of entries) {
    const variantId = Number(entry.item.variant_id);
    const isShippable = Boolean(entry.variant.shipping_enabled);
    const itemMode = normalizeDeliveryMode(deliveryModes?.[variantId]);
    if (!isShippable && itemMode === "livraison") {
      const error = new Error(
        "Cet article ne peut pas être expédié. Sélectionnez le retrait."
      );
      error.status = 400;
      throw error;
    }

    if (mode === "retrait") {
      mode = itemMode;
    } else if (itemMode !== mode) {
      const error = new Error(
        "Tous les articles d'un même vendeur doivent avoir le même mode de livraison."
      );
      error.status = 400;
      throw error;
    }

    if (itemMode === "livraison") {
      const rawAddress = String(deliveryAddresses?.[variantId] ?? "").trim();
      const rawPhone = String(deliveryPhones?.[variantId] ?? "").trim();
      if (!rawAddress || !rawPhone) {
        const error = new Error(
          "Adresse et téléphone requis pour la livraison."
        );
        error.status = 400;
        throw error;
      }

      address = address ?? rawAddress;
      phone = phone ?? rawPhone;

      if (address !== rawAddress || phone !== rawPhone) {
        const error = new Error(
          "Utilisez une adresse et un téléphone uniques par vendeur."
        );
        error.status = 400;
        throw error;
      }
    }
  }

  return { mode, address, phone };
};

const resolveSellerPaymentMode = ({
  entries,
  paymentModes,
  sellerSettings,
}) => {
  let mode = null;

  for (const entry of entries) {
    const variantId = Number(entry.item.variant_id);
    const itemMode = normalizePaymentMode(paymentModes?.[variantId]);

    if (!itemMode) continue;

    if (!mode) {
      mode = itemMode;
    } else if (itemMode !== mode) {
      const error = new Error(
        "Tous les articles d'un même vendeur doivent avoir le même mode de paiement."
      );
      error.status = 400;
      throw error;
    }
  }

  if (!mode) {
    if (sellerSettings?.paymentInPerson) return "main_propre";
    if (sellerSettings?.paymentOnline) return "en_ligne";
    const error = new Error(
      "Aucun mode de paiement disponible pour ce vendeur."
    );
    error.status = 400;
    throw error;
  }

  const allowed =
    (mode === "main_propre" && sellerSettings?.paymentInPerson) ||
    (mode === "en_ligne" && sellerSettings?.paymentOnline);

  if (!allowed) {
    const error = new Error(
      "Le mode de paiement sélectionné n'est pas disponible pour ce vendeur."
    );
    error.status = 400;
    throw error;
  }

  return mode;
};

const createOrderWithItems = async ({
  clientId,
  items,
  variantsById,
  deliveryModes,
  deliveryAddresses,
  deliveryPhones,
  paymentModes,
  offerId = null,
  orderType = "STANDARD_ORDER",
  unitPriceOverrides = {},
  client = db,
}) => {
  const sellerBuckets = new Map();

  let resolvedOfferId = null;
  for (const item of items) {
    const variant = variantsById.get(Number(item.variant_id));
    if (!variant) {
      const error = new Error("Variante introuvable");
      error.status = 404;
      throw error;
    }

    if (variant.status && variant.status !== "active") {
      const error = new Error(
        "Un des articles sélectionnés n'est plus disponible"
      );
      error.status = 400;
      throw error;
    }

    const sellerId = Number(variant.seller_id);
    if (item.offer_id !== undefined && item.offer_id !== null) {
      if (resolvedOfferId === null) {
        resolvedOfferId = Number(item.offer_id);
      } else if (resolvedOfferId !== Number(item.offer_id)) {
        const error = new Error(
          "Une seule offre peut être associée à une commande"
        );
        error.status = 400;
        throw error;
      }
    }
    const bucket = sellerBuckets.get(sellerId) ?? [];
    bucket.push({ item, variant });
    sellerBuckets.set(sellerId, bucket);
  }

  const sellerPayloads = [];
  let orderTotal = 0;
  const sellerSettingsById = await fetchSellerShippingSettings(
    Array.from(sellerBuckets.keys()),
    client
  );

  for (const [sellerId, bucket] of sellerBuckets.entries()) {
    const { mode, address, phone } = resolveSellerDelivery({
      sellerId,
      entries: bucket,
      deliveryModes,
      deliveryAddresses,
      deliveryPhones,
    });
    const paymentMode = resolveSellerPaymentMode({
      entries: bucket,
      paymentModes,
      sellerSettings: sellerSettingsById.get(sellerId),
    });
    const orderItems = bucket.map((entry) => {
      const variantId = Number(entry.item.variant_id);
      return buildItemPayload({
        item: entry.item,
        variant: entry.variant,
        unitPriceOverride: unitPriceOverrides[variantId],
      });
    });
    const subtotalProducts = Number(
      orderItems
        .reduce((sum, orderItem) => sum + orderItem.totalPrice, 0)
        .toFixed(2)
    );
    const hasShippableItems = bucket.some((entry) =>
      Boolean(entry.variant.shipping_enabled)
    );
    const shippingPrice =
      mode === "livraison"
        ? calculateSellerShippingPrice({
            hasShippableItems,
            subtotalProducts,
            sellerSettings: sellerSettingsById.get(sellerId),
          })
        : 0;
    const totalAmount = Number((subtotalProducts + shippingPrice).toFixed(2));

    orderTotal = Number((orderTotal + totalAmount).toFixed(2));
    sellerPayloads.push({
      sellerId,
      mode,
      address,
      phone,
      paymentMode,
      shippingPrice,
      subtotalProducts,
      totalAmount,
      items: orderItems,
    });
  }

  const orderRes = await client.query(
    `
    INSERT INTO orders (client_user_id, total_amount, status)
    VALUES ($1, $2, 'PENDING')
    RETURNING *
    `,
    [clientId, orderTotal]
  );
  const order = orderRes.rows[0];
  const orderReference = generateOrderReference({
    orderId: order.id,
    createdAt: order.created_at,
  });
  const updatedOrderRes = await client.query(
    `
    UPDATE orders
    SET reference = $1
    WHERE id = $2
    RETURNING *
    `,
    [orderReference, order.id]
  );
  const updatedOrder = updatedOrderRes.rows[0];

  const sellerOrders = [];
  const sortedSellerPayloads = [...sellerPayloads].sort(
    (a, b) => a.sellerId - b.sellerId
  );

  for (const [index, payload] of sortedSellerPayloads.entries()) {
    const sellerReference = generateSellerOrderReference({
      orderReference,
      sequence: index + 1,
    });
    const sellerOrderRes = await client.query(
      `
      INSERT INTO seller_orders
      (order_id, seller_user_id, reference, offer_id, order_type, shipping_price, subtotal_products, total_amount,
       status, reception_mode, shipping_address, phone)
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8,'PENDING',$9,$10,$11)
      RETURNING *
      `,
      [
        updatedOrder.id,
        payload.sellerId,
        sellerReference,
        offerId: offerId ?? resolvedOfferId,
        orderType,
        payload.shippingPrice,
        payload.subtotalProducts,
        payload.totalAmount,
        payload.mode,
        payload.address,
        payload.phone,
      ]
    );

    const sellerOrder = sellerOrderRes.rows[0];

    for (const item of payload.items) {
      await client.query(
        `
        INSERT INTO order_items
        (seller_order_id, variant_id, quantity, unit_price, total_price)
        VALUES ($1,$2,$3,$4,$5)
        `,
        [
          sellerOrder.id,
          item.variantId,
          item.quantity,
          item.unitPrice,
          item.totalPrice,
        ]
      );
    }

    sellerOrders.push({
      ...sellerOrder,
      items: payload.items,
    });
  }

  return { order: updatedOrder, sellerOrders };
};

module.exports = {
  createOrderWithItems,
  normalizeDeliveryMode,
};
