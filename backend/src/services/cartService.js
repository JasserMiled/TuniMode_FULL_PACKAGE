const db = require("../db");
const { generateOrderReference } = require("./orderReferenceService");
const { createOffer } = require("./offerService");

const buildCartItemPayload = (row) => ({
  id: row.id,
  user_id: row.user_id,
  product_id: row.product_id,
  seller_id: row.seller_id,
  quantity: Number(row.quantity),
  price: Number(row.price),
  created_at: row.created_at,
  updated_at: row.updated_at,
product: {
  id: row.product_id,
  title: row.product_title,
  reference_code: row.product_reference_code,
  price: row.product_price,
  status: row.product_status,
  image_url: row.product_image_url,
  accept_offers: row.product_accept_offers, // ✅ IMPORTANT
},
});

const fetchListing = async (client, productId) => {
  const { rows } = await client.query(
    `
    SELECT id, seller_id, title, reference_code, price, status, accept_offers
    FROM listings
    WHERE id = $1
    `,
    [productId]
  );
  return rows[0];
};

const getCartItems = async (userId, client = db) => {
  const { rows } = await client.query(
    `
    SELECT ci.*,
           l.title AS product_title,
           l.reference_code AS product_reference_code,
           l.price AS product_price,
           l.status AS product_status,
		   l.accept_offers AS product_accept_offers,
           (
             SELECT li.url
             FROM listing_images li
             WHERE li.listing_id = l.id
             ORDER BY li.sort_order ASC
             LIMIT 1
           ) AS product_image_url
    FROM cart_items ci
    JOIN listings l ON l.id = ci.product_id
    WHERE ci.user_id = $1
    ORDER BY ci.created_at DESC
    `,
    [userId]
  );

  return rows.map(buildCartItemPayload);
};

const addToCart = async ({ userId, productId, quantity }) =>
  db.withTransaction(async (client) => {
    const listing = await fetchListing(client, productId);
    if (!listing) {
      const err = new Error("Annonce introuvable");
      err.status = 404;
      throw err;
    }

    if (listing.status !== "active") {
      const err = new Error("Cette annonce n'est pas disponible");
      err.status = 400;
      throw err;
    }

    const unitPrice = Number(listing.price);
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
      INSERT INTO cart_items (user_id, product_id, seller_id, quantity, price)
      VALUES ($1, $2, $3, $4, $5)
      ON CONFLICT (user_id, product_id)
      DO UPDATE SET
        quantity = cart_items.quantity + EXCLUDED.quantity,
        price = EXCLUDED.price,
        seller_id = EXCLUDED.seller_id,
        updated_at = NOW()
      `,
      [userId, productId, listing.seller_id, normalizedQuantity, unitPrice]
    );

    return getCartItems(userId, client);
  });

const removeFromCart = async ({ userId, productId }) =>
  db.withTransaction(async (client) => {
    const result = await client.query(
      `
      DELETE FROM cart_items
      WHERE user_id = $1 AND product_id = $2
      RETURNING id
      `,
      [userId, productId]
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
    const productId = Number(item.product_id);
    const quantity = Number(item.quantity);
    if (!Number.isInteger(productId) || productId <= 0) continue;
    if (!Number.isInteger(quantity) || quantity <= 0) continue;
    const existing = byId.get(productId) ?? 0;
    byId.set(productId, existing + quantity);
  }
  return Array.from(byId.entries()).map(([productId, quantity]) => ({
    productId,
    quantity,
  }));
};

const syncCart = async ({ userId, localItems }) =>
  db.withTransaction(async (client) => {
    const normalizedItems = normalizeSyncItems(localItems);
    if (normalizedItems.length === 0) {
      return getCartItems(userId, client);
    }

    const productIds = normalizedItems.map((item) => item.productId);
    const listingsRes = await client.query(
      `
      SELECT id, seller_id, price, status
      FROM listings
      WHERE id = ANY($1)
      `,
      [productIds]
    );

    const listingById = new Map(
      listingsRes.rows.map((row) => [Number(row.id), row])
    );

    for (const item of normalizedItems) {
      const listing = listingById.get(item.productId);
      if (!listing || listing.status !== "active") {
        continue;
      }

      const unitPrice = Number(listing.price);
      if (!Number.isFinite(unitPrice) || unitPrice <= 0) {
        continue;
      }

      await client.query(
        `
        INSERT INTO cart_items (user_id, product_id, seller_id, quantity, price)
        VALUES ($1, $2, $3, $4, $5)
        ON CONFLICT (user_id, product_id)
        DO UPDATE SET
          quantity = cart_items.quantity + EXCLUDED.quantity,
          price = EXCLUDED.price,
          seller_id = EXCLUDED.seller_id,
          updated_at = NOW()
        `,
        [userId, item.productId, listing.seller_id, item.quantity, unitPrice]
      );
    }

    return getCartItems(userId, client);
  });

const createOrderFromCartItem = async ({
  client,
  buyerId,
  cartItem,
  listing,
}) => {
  const quantity = Number(cartItem.quantity);
  const unitPrice = Number(listing.price);
  const defaultTotal = Number((unitPrice * quantity).toFixed(2));

  const orderRes = await client.query(
    `
    INSERT INTO orders
    (buyer_id, seller_id, listing_id, listing_title, listing_reference_code,
     quantity, total_amount, default_total_amount, proposed_total_amount,
     order_type, reception_mode)
    VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)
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
      "retrait",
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

const checkoutClassic = async ({ userId, productIds }) =>
  db.withTransaction(async (client) => {
    const { rows: cartRows } = await client.query(
      `
      SELECT *
      FROM cart_items
      WHERE user_id = $1 AND product_id = ANY($2)
      FOR UPDATE
      `,
      [userId, productIds]
    );

    if (cartRows.length === 0) {
      const err = new Error("Aucun article sélectionné");
      err.status = 400;
      throw err;
    }

    const listingRes = await client.query(
      `
      SELECT id, seller_id, title, reference_code, price, status
      FROM listings
      WHERE id = ANY($1)
      `,
      [productIds]
    );

    const listingById = new Map(
      listingRes.rows.map((row) => [Number(row.id), row])
    );

    for (const cartItem of cartRows) {
      const listing = listingById.get(Number(cartItem.product_id));
      if (!listing || listing.status !== "active") {
        const err = new Error(
          "Un des articles sélectionnés n'est plus disponible"
        );
        err.status = 400;
        throw err;
      }
    }

    const orders = [];
    for (const cartItem of cartRows) {
      const listing = listingById.get(Number(cartItem.product_id));
      const order = await createOrderFromCartItem({
        client,
        buyerId: userId,
        cartItem,
        listing,
      });
      orders.push(order);
    }

    await client.query(
      `
      DELETE FROM cart_items
      WHERE user_id = $1 AND product_id = ANY($2)
      `,
      [userId, productIds]
    );

    const remaining = await getCartItems(userId, client);

    return { orders, remaining };
  });

const checkoutOffer = async ({ userId, productId, offeredPrice }) => {
  const { rows } = await db.query(
    `
    SELECT id
    FROM cart_items
    WHERE user_id = $1 AND product_id = $2
    `,
    [userId, productId]
  );

  if (!rows[0]) {
    const err = new Error("Article introuvable dans le panier");
    err.status = 404;
    throw err;
  }

  const offer = await createOffer({
    buyerId: userId,
    productId,
    price: offeredPrice,
    expiresAt: null,
  });

  await db.query(
    `
    DELETE FROM cart_items
    WHERE user_id = $1 AND product_id = $2
    `,
    [userId, productId]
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
