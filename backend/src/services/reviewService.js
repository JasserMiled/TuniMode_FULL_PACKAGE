const db = require("../db");
const {
  buildReviewPayload,
  ReviewValidationError,
} = require("../models/reviewModel");

async function fetchOrder(orderId) {
  const { rows } = await db.query(
    "SELECT id, buyer_id, seller_id, listing_id, reference FROM orders WHERE id = $1",
    [orderId]
  );
  return rows[0] || null;
}

function assertParticipant(order, userId) {
  if (order.buyer_id !== userId && order.seller_id !== userId) {
    throw new ReviewValidationError(
      "Vous ne pouvez pas évaluer cette commande",
      403
    );
  }
}

async function getOrderIfParticipant(orderId, userId) {
  const order = await fetchOrder(orderId);
  if (!order) {
    throw new ReviewValidationError("Commande introuvable", 404);
  }
  assertParticipant(order, userId);
  return order;
}

async function createReview({ orderId, rating, comment, reviewer }) {
  if (!reviewer?.id) {
    throw new ReviewValidationError("Utilisateur non authentifié", 401);
  }

  const note = Number(rating);
  if (!Number.isInteger(note) || note < 1 || note > 5) {
    throw new ReviewValidationError("La note doit être entre 1 et 5");
  }

  const order = await fetchOrder(orderId);
  if (!order) {
    throw new ReviewValidationError("Commande introuvable", 404);
  }

  assertParticipant(order, reviewer.id);

  // ✅ DÉTERMINER QUI REÇOIT LA NOTE
  let reviewedUserId;
  let reviewedRole;

  if (reviewer.id === order.buyer_id) {
    reviewedUserId = order.seller_id;
    reviewedRole = "SELLER";
  } else if (reviewer.id === order.seller_id) {
    reviewedUserId = order.buyer_id;
    reviewedRole = "CLIENT";
  } else {
    throw new ReviewValidationError("Reviewer invalide", 403);
  }

  // empêcher doublon
  const exists = await db.query(
    `SELECT id FROM reviews WHERE order_id = $1 AND reviewer_id = $2`,
    [orderId, reviewer.id]
  );
  if (exists.rows.length) {
    throw new ReviewValidationError("Avis déjà existant");
  }

  const payload = buildReviewPayload({
    orderId,
    orderReference: order.reference || `ORD-${orderId}`,
    productId: order.listing_id,
    reviewerId: reviewer.id,
    reviewedUserId,   // ✅ maintenant défini
    reviewedRole,     // ✅ maintenant défini
    rating: note,
    comment,
  });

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
        WHEN r.reviewer_id = o.buyer_id THEN c.profile_name
        WHEN r.reviewer_id = o.seller_id THEN s.shop_name
        ELSE u.email
      END AS "reviewerName"                 -- 👈 camelCase

    FROM reviews r
    LEFT JOIN orders o ON o.id = r.order_id
    JOIN users u ON u.id = r.reviewer_id
    LEFT JOIN clients c ON c.user_id = o.buyer_id
    LEFT JOIN sellers s ON s.user_id = o.seller_id
    WHERE r.order_id = $1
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
        WHEN r.reviewer_id = o.buyer_id THEN c.profile_name
        WHEN r.reviewer_id = o.seller_id THEN s.shop_name
        ELSE u.email
      END AS "reviewerName"

    FROM reviews r
    LEFT JOIN orders o ON o.id = r.order_id
    JOIN users u ON u.id = r.reviewer_id
    LEFT JOIN clients c ON c.user_id = o.buyer_id
    LEFT JOIN sellers s ON s.user_id = o.seller_id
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
  getOrderIfParticipant,
  listOrderReviews,
  listReviewsForUser,
  listReviewsForSeller,
  listReviewsForClient,
  countReviewsForUser,
  ReviewValidationError,
};
