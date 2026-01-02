const db = require("../db");
const config = require("../config");
const { generateOrderReference } = require("./orderReferenceService");

const DEFAULT_SHIPPING_PRICE = Math.max(
  0,
  Number(config.shipping?.defaultPrice ?? 0)
);

const normalizeDeliveryMode = (value) =>
  value === "livraison" ? "livraison" : "retrait";

const calculateShippingPrice = (mode) =>
  mode === "livraison" ? DEFAULT_SHIPPING_PRICE : 0;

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
  items,
  deliveryModes,
  deliveryAddresses,
  deliveryPhones,
}) => {
  let mode = "retrait";
  let address = null;
  let phone = null;

  for (const item of items) {
    const variantId = Number(item.variant_id);
    const itemMode = normalizeDeliveryMode(deliveryModes?.[variantId]);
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

const createOrderWithItems = async ({
  clientId,
  items,
  variantsById,
  deliveryModes,
  deliveryAddresses,
  deliveryPhones,
  offerId = null,
  orderType = "STANDARD_ORDER",
  unitPriceOverrides = {},
  client = db,
}) => {
  const sellerBuckets = new Map();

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
    const bucket = sellerBuckets.get(sellerId) ?? [];
    bucket.push({ item, variant });
    sellerBuckets.set(sellerId, bucket);
  }

  const sellerPayloads = [];
  let orderTotal = 0;

  for (const [sellerId, bucket] of sellerBuckets.entries()) {
    const { mode, address, phone } = resolveSellerDelivery({
      sellerId,
      items: bucket.map((entry) => entry.item),
      deliveryModes,
      deliveryAddresses,
      deliveryPhones,
    });
    const shippingPrice = calculateShippingPrice(mode);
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
    const totalAmount = Number((subtotalProducts + shippingPrice).toFixed(2));

    orderTotal = Number((orderTotal + totalAmount).toFixed(2));
    sellerPayloads.push({
      sellerId,
      mode,
      address,
      phone,
      shippingPrice,
      subtotalProducts,
      totalAmount,
      items: orderItems,
    });
  }

  const orderRes = await client.query(
    `
    INSERT INTO orders (client_user_id, total_amount, status)
    VALUES ($1, $2, 'pending')
    RETURNING *
    `,
    [clientId, orderTotal]
  );
  const order = orderRes.rows[0];

  const sellerOrders = [];

  for (const payload of sellerPayloads) {
    const sellerOrderRes = await client.query(
      `
      INSERT INTO seller_orders
      (order_id, seller_user_id, offer_id, order_type, shipping_price, subtotal_products, total_amount,
       status, reception_mode, shipping_address, phone)
      VALUES ($1,$2,$3,$4,$5,$6,$7,'pending',$8,$9,$10)
      RETURNING *
      `,
      [
        order.id,
        payload.sellerId,
        offerId,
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
    const reference = generateOrderReference({
      orderId: sellerOrder.id,
      sellerId: payload.sellerId,
      clientId,
      createdAt: sellerOrder.created_at,
    });

    const updatedSellerOrderRes = await client.query(
      `
      UPDATE seller_orders
      SET reference = $1
      WHERE id = $2
      RETURNING *
      `,
      [reference, sellerOrder.id]
    );
    const updatedSellerOrder = updatedSellerOrderRes.rows[0];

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
      ...updatedSellerOrder,
      items: payload.items,
    });
  }

  return { order, sellerOrders };
};

module.exports = {
  calculateShippingPrice,
  createOrderWithItems,
  normalizeDeliveryMode,
};
