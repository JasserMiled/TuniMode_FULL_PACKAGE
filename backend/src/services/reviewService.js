const db = require("../db");
const {
  buildReviewPayload,
  ReviewValidationError,
} = require("../models/reviewModel");

async function fetchSellerOrder(sellerOrderId) {
  const { rows } = await db.query(
    `
    SELECT
      so.id AS seller_order_id,
      so.reference,
      so.seller_user_id,
      o.client_user_id,
      MIN(l.id) AS listing_id
    FROM seller_orders so
    JOIN orders o ON o.id = so.order_id
    JOIN order_items oi ON oi.seller_order_id = so.id
    JOIN listing_variants lv ON lv.id = oi.variant_id
    JOIN listings l ON l.id = lv.listing_id
    WHERE so.id = $1
    GROUP BY so.id, so.reference, so.seller_user_id, o.client_user_id
    `,
    [sellerOrderId]
  );
  return rows[0] || null;
}

function assertParticipant(sellerOrder, userId) {
  const uid = Number(userId);

  if (
    Number(sellerOrder.client_user_id) !== uid &&
    Number(sellerOrder.seller_user_id) !== uid
  ) {
    throw new ReviewValidationError(
      "Vous ne pouvez pas évaluer cette commande",
      403
    );
  }
}

async function getSellerOrderIfParticipant(sellerOrderId, userId) {
  if (!Number.isInteger(sellerOrderId) || sellerOrderId <= 0) {
    throw new ReviewValidationError("Identifiant commande invalide", 400);
  }
  const sellerOrder = await fetchSellerOrder(sellerOrderId);
  if (!sellerOrder) {
    throw new ReviewValidationError("Commande introuvable", 404);
  }
  assertParticipant(sellerOrder, userId);
  return sellerOrder;
}

async function createReview({ sellerOrderId, rating, comment, reviewer }) {
  if (!reviewer?.id) {
    throw new ReviewValidationError("Utilisateur non authentifié", 401);
  }

  const normalizedSellerOrderId = Number(sellerOrderId);
  if (!Number.isInteger(normalizedSellerOrderId) || normalizedSellerOrderId <= 0) {
    throw new ReviewValidationError("Identifiant commande invalide", 400);
  }

  const note = Number(rating);
  if (!Number.isInteger(note) || note < 1 || note > 5) {
    throw new ReviewValidationError("La note doit être entre 1 et 5");
  }

  const sellerOrder = await fetchSellerOrder(normalizedSellerOrderId);
  if (!sellerOrder) {
    throw new ReviewValidationError("Commande introuvable", 404);
  }

  assertParticipant(sellerOrder, reviewer.id);

  // ✅ DÉTERMINER QUI REÇOIT LA NOTE
  let reviewedUserId;
  let reviewedRole;

const reviewerId = Number(reviewer.id);
const clientId = Number(sellerOrder.client_user_id);
const sellerId = Number(sellerOrder.seller_user_id);

if (reviewerId === clientId) {
  reviewedUserId = sellerId;
  reviewedRole = "SELLER";
} else if (reviewerId === sellerId) {
  reviewedUserId = clientId;
  reviewedRole = "CLIENT";
} else {
  throw new ReviewValidationError("Reviewer invalide", 403);
}

  // empêcher doublon
const exists = await db.query(
  `SELECT id FROM reviews WHERE seller_order_id = $1 AND reviewer_id = $2`,
  [normalizedSellerOrderId, reviewer.id]
);
  if (exists.rows.length) {
    throw new ReviewValidationError("Avis déjà existant");
  }

const payload = {
  seller_order_id: normalizedSellerOrderId,
  order_reference: sellerOrder.reference || `ORD-${normalizedSellerOrderId}`,
  product_id: sellerOrder.listing_id,
  reviewer_id: reviewer.id,
  reviewed_user_id: reviewedUserId,
  reviewed_role: reviewedRole,
  rating: note,
  comment,
};

  const cols = Object.keys(payload).join(", ");
  const vals = Object.values(payload);
  const params = vals.map((_, i) => `$${i + 1}`).join(", ");

  const { rows } = await db.query(
    `INSERT INTO reviews (${cols}) VALUES (${params}) RETURNING *`,
    vals
  );
  await updateUserRating(reviewedUserId);
  return rows[0];
}

async function listOrderReviews(orderId) {
  const { rows } = await db.query(
    `
    SELECT
      r.id,
      r.rating,
      r.comment,
      r.reviewer_id AS "reviewerId",
      r.order_reference AS "orderReference",
      u.avatar_url AS "reviewerAvatarUrl",

      r.created_at AS "createdAt",          -- 👈 camelCase
      CASE
        WHEN r.reviewer_id = o.client_user_id THEN c.profile_name
        WHEN r.reviewer_id = so.seller_user_id THEN s.shop_name
        ELSE u.email
      END AS "reviewerName"                 -- 👈 camelCase

    FROM reviews r
    LEFT JOIN seller_orders so ON so.id = r.seller_order_id
    LEFT JOIN orders o ON o.id = so.order_id
    JOIN users u ON u.id = r.reviewer_id
    LEFT JOIN clients c ON c.user_id = o.client_user_id
    LEFT JOIN sellers s ON s.user_id = so.seller_user_id
    WHERE r.seller_order_id = $1
    ORDER BY r.created_at DESC
    `,
    [orderId]
  );

  return rows;
}

async function listReviewsForUser(userId, options = {}) {
  // Use a single pooled query (no manual client connection) to avoid leaking PG clients.
  const limit =
    Number.isInteger(options.limit) && options.limit > 0 ? Number(options.limit) : null;
  const offset =
    Number.isInteger(options.offset) && options.offset >= 0 ? Number(options.offset) : 0;

  const reviewQuery = `
    SELECT
      r.id,
      r.rating,
      r.comment,
      r.reviewer_id AS "reviewerId",
      r.order_reference AS "orderReference",
      r.created_at AS "createdAt",
      u.avatar_url AS "reviewerAvatarUrl",

      CASE
        WHEN r.reviewer_id = o.client_user_id THEN c.profile_name
        WHEN r.reviewer_id = so.seller_user_id THEN s.shop_name
        ELSE u.email
      END AS "reviewerName"

    FROM reviews r
    LEFT JOIN seller_orders so ON so.id = r.seller_order_id
    LEFT JOIN orders o ON o.id = so.order_id
    JOIN users u ON u.id = r.reviewer_id
    LEFT JOIN clients c ON c.user_id = o.client_user_id
    LEFT JOIN sellers s ON s.user_id = so.seller_user_id
    WHERE r.reviewed_user_id = $1
    ORDER BY r.created_at DESC
    `;

  const usePagination = Boolean(limit);
  const paginationClause = usePagination ? " LIMIT $2 OFFSET $3" : "";
  const queryParams = usePagination ? [userId, limit, offset] : [userId];

  const { rows } = await db.query(`${reviewQuery}${paginationClause}`, queryParams);
  return rows;
}

function listReviewsForSeller(userId, options) {
  return listReviewsForUser(userId, options);
}

function listReviewsForClient(userId, options) {
  return listReviewsForUser(userId, options);
}

async function countReviewsForUser(userId) {
  const { rows } = await db.query(
    `SELECT COUNT(*)::INT AS count FROM reviews WHERE reviewed_user_id = $1`,
    [userId]
  );

  return Number(rows[0]?.count) || 0;
}
async function updateUserRating(userId) {
  const { rows } = await db.query(
    `
    SELECT
      COUNT(*) AS count,
      ROUND(AVG(rating)::numeric, 1) AS avg
    FROM reviews
    WHERE reviewed_user_id = $1
    `,
    [userId]
  );

  const count = Number(rows[0].count);
  const avg = rows[0].avg;

  await db.query(
    `
    UPDATE users
    SET rating = $1,
        reviews_count = $2
    WHERE id = $3
    `,
    [avg, count, userId]
  );
}

module.exports = {
  createReview,
  getSellerOrderIfParticipant,
  listOrderReviews,
  listReviewsForUser,
  listReviewsForSeller,
  listReviewsForClient,
  countReviewsForUser,
  ReviewValidationError,
};
