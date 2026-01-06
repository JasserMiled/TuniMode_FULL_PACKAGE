const db = require("../db");

const OFFER_STATUSES = {
  SUBMITTED: "OFFER_SUBMITTED",
  COUNTERED: "COUNTER_OFFER_SENT",
  ACCEPTED: "OFFER_ACCEPTED",
  REJECTED: "OFFER_REJECTED",
  EXPIRED: "OFFER_EXPIRED",
  WAITING: "WAITING_FOR_BUYER_CONFIRMATION",
};

const TERMINAL_STATUSES = new Set([OFFER_STATUSES.REJECTED, OFFER_STATUSES.EXPIRED]);

const assertParticipant = (offer, userId) => {
  const uid = Number(userId);
  const buyerId = Number(offer.buyer_id);
  const sellerId = Number(offer.seller_id);

  if (![buyerId, sellerId].includes(uid)) {
    const err = new Error("Accès refusé");
    err.status = 403;
    throw err;
  }
};
const assertMutable = (offer) => {
  if (TERMINAL_STATUSES.has(offer.status)) {
    const err = new Error("Cette offre n'est plus active");
    err.status = 400;
    throw err;
  }
};

const fetchOfferWithListing = async (offerId, client = db) => {
  const { rows } = await client.query(
    `
   SELECT o.*,
       c.id AS color_id,
       c.name AS color_name,
       c.hex_code AS color_hex_code,
       l.seller_id,
       l.title AS product_title,
       l.reference_code AS product_reference_code,
       l.price AS product_price,
       l.status AS product_status,
       l.city AS product_city,
       (
         SELECT om.sender_id
         FROM offer_messages om
         WHERE om.offer_id = o.id
         ORDER BY om.created_at DESC, om.id DESC
         LIMIT 1
       ) AS last_sender_id,
       (
         SELECT li.url
         FROM listing_images li
         WHERE li.listing_id = l.id
         ORDER BY li.sort_order ASC
         LIMIT 1
       ) AS product_image_url
FROM offers o
LEFT JOIN colors c ON c.id = o.color_id
JOIN listings l ON l.id = o.product_id
WHERE o.id = $1
FOR UPDATE OF o;

    `,
    [offerId]
  );

  return rows[0];
};

const buildOfferPayload = (offer) => ({
  id: offer.id,
  product_id: offer.product_id,
  buyer_id: offer.buyer_id,
  seller_id: offer.seller_id,
  status: offer.status,
  last_price: Number(offer.last_price),
  last_sender_id: offer.last_sender_id ?? null,
  expires_at: offer.expires_at,
  created_at: offer.created_at,
  updated_at: offer.updated_at,
  color: offer.color_id
    ? {
        id: offer.color_id,
        name: offer.color_name,
        hex_code: offer.color_hex_code,
      }
    : null,
  product: {
    id: offer.product_id,
    title: offer.product_title,
    reference_code: offer.product_reference_code,
    price: offer.product_price,
    city: offer.product_city,
    image_url: offer.product_image_url,
  },
});

const createOffer = async ({ buyerId, productId, colorId, price, expiresAt }) =>
  db.withTransaction(async (client) => {
    const listingRes = await client.query(
      "SELECT id, seller_id, status, accept_offers FROM listings WHERE id = $1",
      [productId]
    );
    const listing = listingRes.rows[0];
    if (!listing) {
      const err = new Error("Annonce introuvable");
      err.status = 404;
      throw err;
    }

    if (listing.status !== "active") {
      const err = new Error("Cette annonce n'est pas disponible pour une offre");
      err.status = 400;
      throw err;
    }

    if (listing.accept_offers === false) {
      const err = new Error("Le vendeur n'accepte pas les offres pour cette annonce");
      err.status = 400;
      throw err;
    }

    if (listing.seller_id === buyerId) {
      const err = new Error("Vous ne pouvez pas négocier votre propre annonce");
      err.status = 400;
      throw err;
    }

    const offerRes = await client.query(
      `
      INSERT INTO offers
      (product_id, buyer_id, status, last_price, expires_at, color_id)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING *
      `,
      [
        productId,
        buyerId,
        OFFER_STATUSES.SUBMITTED,
        price,
        expiresAt ?? null,
        colorId ?? null,
      ]
    );

    const offer = offerRes.rows[0];

    // Offer messages store the pricing timeline (one row per pricing action).
    await client.query(
      `
      INSERT INTO offer_messages (offer_id, sender_id, price)
      VALUES ($1, $2, $3)
      `,
      [offer.id, buyerId, price]
    );

    const withListing = await fetchOfferWithListing(offer.id, client);
    return buildOfferPayload(withListing);
  });

const counterOffer = async ({ offerId, senderId, price }) =>
  db.withTransaction(async (client) => {
    const offer = await fetchOfferWithListing(offerId, client);
    if (!offer) {
      const err = new Error("Offre introuvable");
      err.status = 404;
      throw err;
    }

    assertParticipant(offer, senderId);
    assertMutable(offer);

    if (offer.status === OFFER_STATUSES.ACCEPTED) {
      const err = new Error("Cette offre a déjà été acceptée");
      err.status = 400;
      throw err;
    }

    if (
      offer.status === OFFER_STATUSES.COUNTERED &&
      offer.last_sender_id === senderId
    ) {
      const err = new Error(
        "Vous devez attendre la réponse de l'autre partie"
      );
      err.status = 400;
      throw err;
    }

    await client.query(
      `
      UPDATE offers
      SET last_price = $1,
          status = $2,
          updated_at = NOW()
      WHERE id = $3
      `,
      [price, OFFER_STATUSES.COUNTERED, offerId]
    );

    // Offer messages store the pricing timeline (one row per pricing action).
    await client.query(
      `
      INSERT INTO offer_messages (offer_id, sender_id, price)
      VALUES ($1, $2, $3)
      `,
      [offerId, senderId, price]
    );

    const updated = await fetchOfferWithListing(offerId, client);
    return buildOfferPayload(updated);
  });

const acceptOffer = async ({ offerId, senderId }) =>
  db.withTransaction(async (client) => {
    const offer = await fetchOfferWithListing(offerId, client);
    if (!offer) {
      const err = new Error("Offre introuvable");
      err.status = 404;
      throw err;
    }

    assertParticipant(offer, senderId);
    assertMutable(offer);

    if (offer.status === OFFER_STATUSES.ACCEPTED) {
      const err = new Error("Cette offre est déjà acceptée");
      err.status = 400;
      throw err;
    }

    if (
      offer.status === OFFER_STATUSES.COUNTERED &&
      offer.last_sender_id === senderId
    ) {
      const err = new Error(
        "Vous devez attendre la réponse de l'autre partie"
      );
      err.status = 400;
      throw err;
    }

    await client.query(
      `
      UPDATE offers
      SET status = $1,
          updated_at = NOW()
      WHERE id = $2
      `,
      [OFFER_STATUSES.ACCEPTED, offerId]
    );

    // Offer messages store the pricing timeline (one row per pricing action).
    await client.query(
      `
      INSERT INTO offer_messages (offer_id, sender_id, price)
      VALUES ($1, $2, $3)
      `,
      [offerId, senderId, offer.last_price]
    );

    const updated = await fetchOfferWithListing(offerId, client);
    return buildOfferPayload(updated);
  });

const rejectOffer = async ({ offerId, senderId }) =>
  db.withTransaction(async (client) => {
    const offer = await fetchOfferWithListing(offerId, client);
    if (!offer) {
      const err = new Error("Offre introuvable");
      err.status = 404;
      throw err;
    }

    assertParticipant(offer, senderId);
    assertMutable(offer);

    if (offer.status === OFFER_STATUSES.ACCEPTED) {
      const err = new Error("Cette offre a déjà été acceptée");
      err.status = 400;
      throw err;
    }

    if (
      offer.status === OFFER_STATUSES.COUNTERED &&
      offer.last_sender_id === senderId
    ) {
      const err = new Error(
        "Vous devez attendre la réponse de l'autre partie"
      );
      err.status = 400;
      throw err;
    }

    await client.query(
      `
      UPDATE offers
      SET status = $1,
          updated_at = NOW()
      WHERE id = $2
      `,
      [OFFER_STATUSES.REJECTED, offerId]
    );

    const updated = await fetchOfferWithListing(offerId, client);
    return buildOfferPayload(updated);
  });

const confirmOffer = async ({ offerId, buyerId }) =>
  db.withTransaction(async (client) => {
    const offer = await fetchOfferWithListing(offerId, client);
    if (!offer) {
      const err = new Error("Offre introuvable");
      err.status = 404;
      throw err;
    }

const uid = Number(buyerId);
const buyerIdOffer = Number(offer.buyer_id);

if (uid !== buyerIdOffer) {
  const err = new Error("Seul l'acheteur peut confirmer l'offre");
  err.status = 403;
  throw err;
}

    if (offer.status !== OFFER_STATUSES.ACCEPTED) {
      const err = new Error("Cette offre doit être acceptée avant confirmation");
      err.status = 400;
      throw err;
    }

    if (offer.product_status !== "active") {
      const err = new Error("Cette annonce n'est plus disponible");
      err.status = 400;
      throw err;
    }

    const existingOrder = await client.query(
      "SELECT id FROM seller_orders WHERE offer_id = $1",
      [offerId]
    );
    if (existingOrder.rows[0]) {
      const err = new Error("Une commande a déjà été créée pour cette offre");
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
             l.status
      FROM listing_variants lv
      LEFT JOIN colors c ON c.id = lv.color_id
      JOIN listings l ON l.id = lv.listing_id
      WHERE lv.listing_id = $1
      AND ($2::INT IS NULL OR lv.color_id = $2)
      ORDER BY lv.id ASC
      LIMIT 1
      `,
      [offer.product_id, offer.color_id ?? null]
    );

    const variant = variantRes.rows[0];
    if (!variant) {
      const err = new Error("Variante introuvable pour cette offre");
      err.status = 404;
      throw err;
    }

    const offerPrice = Number(offer.last_price);
    if (!Number.isFinite(offerPrice) || offerPrice <= 0) {
      const err = new Error("Prix de l'offre invalide");
      err.status = 400;
      throw err;
    }

    await client.query(
      `
      INSERT INTO cart_items
      (user_id, variant_id, seller_id, quantity, price, color_id, offer_id)
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      ON CONFLICT (user_id, variant_id)
      DO UPDATE SET
        quantity = EXCLUDED.quantity,
        price = EXCLUDED.price,
        seller_id = EXCLUDED.seller_id,
        color_id = EXCLUDED.color_id,
        offer_id = EXCLUDED.offer_id,
        updated_at = NOW()
      `,
      [
        buyerId,
        variant.variant_id,
        variant.seller_id,
        1,
        offerPrice,
        variant.variant_color_id ?? null,
        offerId,
      ]
    );

    return { added_to_cart: true, variant_id: variant.variant_id };
  });

const listOffersForUser = async (userId) => {
  const { rows } = await db.query(
    `
    SELECT o.id,
           o.product_id,
           o.buyer_id,
           o.status,
           o.last_price,
           o.expires_at,
           o.created_at,
           o.updated_at,
           o.color_id,
           c.name AS color_name,
           c.hex_code AS color_hex_code,
           l.seller_id,
           l.title AS product_title,
           l.reference_code AS product_reference_code,
           l.price AS product_price,
           l.city AS product_city,
           (
             SELECT om.sender_id
             FROM offer_messages om
             WHERE om.offer_id = o.id
             ORDER BY om.created_at DESC, om.id DESC
             LIMIT 1
           ) AS last_sender_id,
           (
             SELECT li.url
             FROM listing_images li
             WHERE li.listing_id = l.id
             ORDER BY li.sort_order ASC
             LIMIT 1
           ) AS product_image_url
    FROM offers o
    LEFT JOIN colors c ON c.id = o.color_id
    JOIN listings l ON l.id = o.product_id
    WHERE o.buyer_id = $1 OR l.seller_id = $1
    ORDER BY o.updated_at DESC
    `,
    [userId]
  );

  return rows.map((offer) => buildOfferPayload(offer));
};

module.exports = {
  OFFER_STATUSES,
  createOffer,
  counterOffer,
  acceptOffer,
  rejectOffer,
  confirmOffer,
  listOffersForUser,
};
