const db = require("../db");
const { generateOrderReference } = require("./orderReferenceService");
const { createOffer } = require("./offerService");

const buildCartItemPayload = (row) => ({
  id: row.id,
  user_id: row.user_id,
  variant_id: row.variant_id,
  seller_id: row.seller_id,
  quantity: Number(row.quantity),
  price: Number(row.price),
  created_at: row.created_at,
  updated_at: row.updated_at,
  variant: {
    id: row.variant_id,
    sku: row.variant_sku,
    color: row.variant_color_id
      ? {
          id: row.variant_color_id,
          name: row.variant_color_name,
          hex_code: row.variant_color_hex_code,
        }
      : null,
    size: row.variant_size,
  },
  product: {
    id: row.product_id,
    title: row.product_title,
    reference_code: row.product_reference_code,
    price: row.product_price,
    delivery_price: row.product_delivery_price,
    status: row.product_status,
    delivery_available: row.product_delivery_available,
    pickup_on_site: row.product_pickup_on_site,
    image_url: row.product_image_url,
    accept_offers: row.product_accept_offers, // ✅ IMPORTANT
  },
});

const fetchVariant = async (client, variantId) => {
  const { rows } = await client.query(
    `
    SELECT lv.id AS variant_id,
           lv.sku AS variant_sku,
           lv.color_id AS variant_color_id,
           c.name AS variant_color_name,
           c.hex_code AS variant_color_hex_code,
           lv.size AS variant_size,
           l.id AS listing_id,
           l.seller_id,
           l.title,
           l.reference_code,
           l.price,
           l.status,
           l.accept_offers
    FROM listing_variants lv
    LEFT JOIN colors c ON c.id = lv.color_id
    JOIN listings l ON l.id = lv.listing_id
    WHERE lv.id = $1
    `,
    [variantId]
  );
  return rows[0];
};

const getCartItems = async (userId, client = db) => {
  const { rows } = await client.query(
    `
    SELECT ci.*,
           lv.id AS variant_id,
           lv.sku AS variant_sku,
           lv.color_id AS variant_color_id,
           c.name AS variant_color_name,
           c.hex_code AS variant_color_hex_code,
           lv.size AS variant_size,
           l.id AS product_id,
           l.title AS product_title,
           l.reference_code AS product_reference_code,
           l.price AS product_price,
           l.delivery_price AS product_delivery_price,
           l.status AS product_status,
           l.delivery_available AS product_delivery_available,
           l.pickup_on_site AS product_pickup_on_site,
		   l.accept_offers AS product_accept_offers,
           (
             SELECT li.url
             FROM listing_images li
             WHERE li.listing_id = l.id
             ORDER BY li.sort_order ASC
             LIMIT 1
           ) AS product_image_url
    FROM cart_items ci
    JOIN listing_variants lv ON lv.id = ci.variant_id
    LEFT JOIN colors c ON c.id = lv.color_id
    JOIN listings l ON l.id = lv.listing_id
    WHERE ci.user_id = $1
    ORDER BY ci.created_at DESC
    `,
    [userId]
  );

  return rows.map(buildCartItemPayload);
};

const addToCart = async ({ userId, variantId, quantity }) =>
  db.withTransaction(async (client) => {
    const variant = await fetchVariant(client, variantId);
    if (!variant) {
      const err = new Error("Variante introuvable");
      err.status = 404;
      throw err;
    }

    if (variant.status !== "active") {
      const err = new Error("Cette annonce n'est pas disponible");
      err.status = 400;
      throw err;
    }

    const unitPrice = Number(variant.price);
    if (!Number.isFinite(unitPrice) || unitPrice <= 0) {
      const err = new Error("Produit non commandable");
      err.status = 400;
      throw err;
    }

    const normalizedQuantity = Number(quantity);
    if (!Number.isInteger(normalizedQuantity) || normalizedQuantity <= 0) {
      const err = new Error("Quantité invalide");
      err.status = 400;
      throw err;
    }

    await client.query(
      `
      INSERT INTO cart_items (user_id, variant_id, seller_id, quantity, price, color_id)
      VALUES ($1, $2, $3, $4, $5, $6)
      ON CONFLICT (user_id, variant_id)
      DO UPDATE SET
        quantity = cart_items.quantity + EXCLUDED.quantity,
        price = EXCLUDED.price,
        seller_id = EXCLUDED.seller_id,
        color_id = EXCLUDED.color_id,
        updated_at = NOW()
      `,
      [
        userId,
        variantId,
        variant.seller_id,
        normalizedQuantity,
        unitPrice,
        variant.variant_color_id ?? null,
      ]
    );

    return getCartItems(userId, client);
  });

const removeFromCart = async ({ userId, variantId }) =>
  db.withTransaction(async (client) => {
    const result = await client.query(
      `
      DELETE FROM cart_items
      WHERE user_id = $1 AND variant_id = $2
      RETURNING id
      `,
      [userId, variantId]
    );

    if (result.rows.length === 0) {
      const err = new Error("Article introuvable dans le panier");
      err.status = 404;
      throw err;
    }

    return getCartItems(userId, client);
  });

const normalizeSyncItems = (items = []) => {
  const byId = new Map();
  for (const item of items) {
    const variantId = Number(item.variant_id);
    const quantity = Number(item.quantity);
    if (!Number.isInteger(variantId) || variantId <= 0) continue;
    if (!Number.isInteger(quantity) || quantity <= 0) continue;
    const existing = byId.get(variantId) ?? 0;
    byId.set(variantId, existing + quantity);
  }
  return Array.from(byId.entries()).map(([variantId, quantity]) => ({
    variantId,
    quantity,
  }));
};

const syncCart = async ({ userId, localItems }) =>
  db.withTransaction(async (client) => {
    const normalizedItems = normalizeSyncItems(localItems);
    if (normalizedItems.length === 0) {
      return getCartItems(userId, client);
    }

    const variantIds = normalizedItems.map((item) => item.variantId);
    const variantsRes = await client.query(
      `
      SELECT lv.id AS variant_id,
             lv.color_id AS variant_color_id,
             l.seller_id,
             l.price,
             l.status
      FROM listing_variants lv
      JOIN listings l ON l.id = lv.listing_id
      WHERE lv.id = ANY($1)
      `,
      [variantIds]
    );

    const variantById = new Map(
      variantsRes.rows.map((row) => [Number(row.variant_id), row])
    );

    for (const item of normalizedItems) {
      const variant = variantById.get(item.variantId);
      if (!variant || variant.status !== "active") {
        continue;
      }

      const unitPrice = Number(variant.price);
      if (!Number.isFinite(unitPrice) || unitPrice <= 0) {
        continue;
      }

      await client.query(
        `
        INSERT INTO cart_items (user_id, variant_id, seller_id, quantity, price, color_id)
        VALUES ($1, $2, $3, $4, $5, $6)
        ON CONFLICT (user_id, variant_id)
        DO UPDATE SET
          quantity = EXCLUDED.quantity,
          price = EXCLUDED.price,
          seller_id = EXCLUDED.seller_id,
          color_id = EXCLUDED.color_id,
          updated_at = NOW()
        `,
        [
          userId,
          item.variantId,
          variant.seller_id,
          item.quantity,
          unitPrice,
          variant.variant_color_id ?? null,
        ]
      );
    }

    return getCartItems(userId, client);
  });

const createOrderFromCartItem = async ({
  client,
  buyerId,
  cartItem,
  listing,
  variant,
  receptionMode,
  shippingAddress,
  phone,
}) => {
  const quantity = Number(cartItem.quantity);
  const unitPrice = Number(listing.price);
  const deliveryPrice = Number(listing.delivery_price ?? 0);
  const appliedDeliveryPrice =
    receptionMode === "livraison" ? deliveryPrice : 0;
  const defaultTotal = Number(
    (unitPrice * quantity + appliedDeliveryPrice).toFixed(2)
  );

  const orderRes = await client.query(
    `
    INSERT INTO orders
    (buyer_id, seller_id, listing_id, listing_title, listing_reference_code,
     quantity, total_amount, default_total_amount, proposed_total_amount,
     order_type, reception_mode, shipping_address, phone, variant_id, variant_sku,
     variant_color, variant_size, variant_price, delivery_price, color, size, color_id)
    VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21,$22)
    RETURNING *
    `,
    [
      buyerId,
      listing.seller_id,
      listing.id,
      listing.title,
      listing.reference_code ?? null,
      quantity,
      defaultTotal,
      defaultTotal,
      null,
      "STANDARD_ORDER",
      receptionMode,
      receptionMode === "livraison" ? shippingAddress : null,
      receptionMode === "livraison" ? phone : null,
      variant.variant_id,
      variant.variant_sku,
      variant.variant_color_name,
      variant.variant_size,
      unitPrice,
      deliveryPrice,
      variant.variant_color_name,
      variant.variant_size,
      variant.variant_color_id ?? null,
    ]
  );

  const createdOrder = orderRes.rows[0];
  const reference = generateOrderReference({
    orderId: createdOrder.id,
    sellerId: listing.seller_id,
    clientId: buyerId,
    createdAt: createdOrder.created_at,
  });

  const updatedRes = await client.query(
    "UPDATE orders SET reference = $1 WHERE id = $2 RETURNING *",
    [reference, createdOrder.id]
  );

  return updatedRes.rows[0];
};

const normalizeDeliveryMap = (value) => {
  if (!value || typeof value !== "object") return {};
  return value;
};

const checkoutClassic = async ({
  userId,
  variantIds,
  deliveryModes,
  deliveryAddresses,
  deliveryPhones,
}) =>
  db.withTransaction(async (client) => {
    const normalizedDeliveryModes = normalizeDeliveryMap(deliveryModes);
    const normalizedDeliveryAddresses = normalizeDeliveryMap(deliveryAddresses);
    const normalizedDeliveryPhones = normalizeDeliveryMap(deliveryPhones);

    const { rows: cartRows } = await client.query(
      `
      SELECT *
      FROM cart_items
      WHERE user_id = $1 AND variant_id = ANY($2)
      FOR UPDATE
      `,
      [userId, variantIds]
    );

    if (cartRows.length === 0) {
      const err = new Error("Aucun article sélectionné");
      err.status = 400;
      throw err;
    }

    const variantRes = await client.query(
      `
      SELECT lv.id AS variant_id,
             lv.sku AS variant_sku,
             lv.color_id AS variant_color_id,
             c.name AS variant_color_name,
             c.hex_code AS variant_color_hex_code,
             lv.size AS variant_size,
             l.id AS listing_id,
             l.seller_id,
             l.title,
           l.reference_code,
           l.price,
           l.delivery_price,
           l.status
      FROM listing_variants lv
      LEFT JOIN colors c ON c.id = lv.color_id
      JOIN listings l ON l.id = lv.listing_id
      WHERE lv.id = ANY($1)
      `,
      [variantIds]
    );

    const variantById = new Map(
      variantRes.rows.map((row) => [Number(row.variant_id), row])
    );

    for (const cartItem of cartRows) {
      const variant = variantById.get(Number(cartItem.variant_id));
      if (!variant || variant.status !== "active") {
        const err = new Error(
          "Un des articles sélectionnés n'est plus disponible"
        );
        err.status = 400;
        throw err;
      }
    }

    const orders = [];
    for (const cartItem of cartRows) {
      const variant = variantById.get(Number(cartItem.variant_id));
      const listing = {
        id: variant.listing_id,
        seller_id: variant.seller_id,
        title: variant.title,
        reference_code: variant.reference_code,
        price: variant.price,
        delivery_price: variant.delivery_price,
      };
      const rawMode = normalizedDeliveryModes[cartItem.variant_id];
      const receptionMode = rawMode === "livraison" ? "livraison" : "retrait";
      const shippingAddress =
        normalizedDeliveryAddresses[cartItem.variant_id];
      const phone = normalizedDeliveryPhones[cartItem.variant_id];

      if (receptionMode === "livraison") {
        const trimmedAddress = String(shippingAddress ?? "").trim();
        const trimmedPhone = String(phone ?? "").trim();
        if (!trimmedAddress) {
          const err = new Error("Adresse requise pour la livraison");
          err.status = 400;
          throw err;
        }
        if (!trimmedPhone) {
          const err = new Error("Téléphone requis pour la livraison");
          err.status = 400;
          throw err;
        }
      }

      const order = await createOrderFromCartItem({
        client,
        buyerId: userId,
        cartItem,
        listing,
        variant,
        receptionMode,
        shippingAddress,
        phone,
      });
      orders.push(order);
    }

    await client.query(
      `
      DELETE FROM cart_items
      WHERE user_id = $1 AND variant_id = ANY($2)
      `,
      [userId, variantIds]
    );

    const remaining = await getCartItems(userId, client);

    return { orders, remaining };
  });

const checkoutOffer = async ({ userId, variantId, offeredPrice }) => {
  const { rows } = await db.query(
    `
    SELECT ci.id,
           lv.listing_id,
           lv.color_id
    FROM cart_items ci
    JOIN listing_variants lv ON lv.id = ci.variant_id
    WHERE ci.user_id = $1 AND ci.variant_id = $2
    `,
    [userId, variantId]
  );

  if (!rows[0]) {
    const err = new Error("Article introuvable dans le panier");
    err.status = 404;
    throw err;
  }

  const offer = await createOffer({
    buyerId: userId,
    productId: rows[0].listing_id,
    colorId: rows[0].color_id ?? null,
    price: offeredPrice,
    expiresAt: null,
  });

  await db.query(
    `
    DELETE FROM cart_items
    WHERE user_id = $1 AND variant_id = $2
    `,
    [userId, variantId]
  );

  const items = await getCartItems(userId);

  return { offer, items };
};

module.exports = {
  getCartItems,
  addToCart,
  removeFromCart,
  syncCart,
  checkoutClassic,
  checkoutOffer,
};
