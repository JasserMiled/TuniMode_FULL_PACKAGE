// src/services/reviewService.js
const db = require("../db");
const { buildReviewPayload, ensureSingleTarget, ReviewValidationError } = require("../models/reviewModel");

const accountCte = `
  WITH accounts AS (
    SELECT s.id, COALESCE(s.store_name, s.name) AS name, 'seller' AS role FROM sellers s
    UNION ALL
    SELECT c.id, COALESCE(c.profile_name, c.name) AS name, 'client' AS role FROM clients c
  )
`;

const TARGETS = {
  SELLER: "SELLER",
  CLIENT: "CLIENT",
};

function normalizeTargetType(targetType) {
  if (!targetType) return null;
  return String(targetType).trim().toUpperCase();
}

async function fetchOrder(orderId) {
  const orderRes = await db.query(
    "SELECT id, buyer_id, seller_id, listing_id FROM orders WHERE id = $1",
    [orderId]
  );
  return orderRes.rows[0] || null;
}

function assertParticipant(order, reviewerId) {
  const isBuyer = order.buyer_id === reviewerId;
  const isSeller = order.seller_id === reviewerId;

  if (!isBuyer && !isSeller) {
    throw new ReviewValidationError("Vous ne pouvez pas évaluer cette commande", 403);
  }

  return { isBuyer, isSeller };
}

function resolveTarget({ order, targetType, targetId, reviewerId }) {
  const normalizedTarget = normalizeTargetType(targetType);
  if (![TARGETS.SELLER, TARGETS.CLIENT].includes(normalizedTarget)) {
    throw new ReviewValidationError("targetType doit être CLIENT ou SELLER");
  }

  const isBuyer = order.buyer_id === reviewerId;
  const isSeller = order.seller_id === reviewerId;

  if (normalizedTarget === TARGETS.SELLER) {
    if (!isBuyer) {
      throw new ReviewValidationError(
        "Seul l'acheteur peut laisser un avis sur le vendeur pour cette commande",
        403
      );
    }
    if (targetId && Number(targetId) !== Number(order.seller_id)) {
      throw new ReviewValidationError("targetId ne correspond pas au vendeur de la commande");
    }
    if (order.seller_id === reviewerId) {
      throw new ReviewValidationError("Impossible de laisser un avis sur vous-même");
    }
    return { sellerId: order.seller_id, clientId: null };
  }

  // CLIENT target
  if (!isSeller) {
    throw new ReviewValidationError(
      "Seul le vendeur peut laisser un avis sur l'acheteur pour cette commande",
      403
    );
  }
  if (targetId && Number(targetId) !== Number(order.buyer_id)) {
    throw new ReviewValidationError("targetId ne correspond pas à l'acheteur de la commande");
  }
  if (order.buyer_id === reviewerId) {
    throw new ReviewValidationError("Impossible de laisser un avis sur vous-même");
  }
  return { sellerId: null, clientId: order.buyer_id };
}

async function createReview({ orderId, rating, comment, targetType, targetId, reviewer }) {
  if (!orderId) {
    throw new ReviewValidationError("order_id requis");
  }

  const normalizedRating = Number(rating);
  if (!Number.isInteger(normalizedRating) || normalizedRating < 1 || normalizedRating > 5) {
    throw new ReviewValidationError("La note doit être un entier entre 1 et 5");
  }

  const order = await fetchOrder(orderId);
  if (!order) {
    throw new ReviewValidationError("Commande introuvable", 404);
  }

  assertParticipant(order, reviewer.id);
  const target = resolveTarget({ order, targetType, targetId, reviewerId: reviewer.id });
  ensureSingleTarget(target);

  const existing = await db.query(
    `SELECT id FROM reviews WHERE order_id = $1 AND reviewer_id = $2`,
    [orderId, reviewer.id]
  );
  if (existing.rows[0]) {
    throw new ReviewValidationError("Vous avez déjà laissé un avis pour cette commande");
  }

const payload = buildReviewPayload({
  orderId,
  productId: order.listing_id,
  reviewerId: reviewer.id,
  reviewerRole: reviewer.role, // 👈 FIX
  rating: normalizedRating,
  comment,
  clientId: target.clientId,
  sellerId: target.sellerId,
});


  const insertColumns = Object.keys(payload).join(", ");
  const placeholders = Object.keys(payload)
    .map((_, idx) => `$${idx + 1}`)
    .join(", ");
  const values = Object.values(payload);

  const result = await db.query(
    `INSERT INTO reviews (${insertColumns}) VALUES (${placeholders}) RETURNING *`,
    values
  );

  return result.rows[0];
}

async function getOrderIfParticipant(orderId, participantId) {
  const order = await fetchOrder(orderId);
  if (!order) {
    throw new ReviewValidationError("Commande introuvable", 404);
  }

  assertParticipant(order, participantId);
  return order;
}

async function listOrderReviews(orderId) {
  const reviews = await db.query(
    `${accountCte}
     SELECT r.*, a.name AS reviewer_name, a.role AS reviewer_role
     FROM reviews r
     JOIN accounts a ON r.reviewer_id = a.id
     WHERE r.order_id = $1
     ORDER BY r.created_at ASC`,
    [orderId]
  );

  return reviews.rows;
}

async function listReviewsForSeller(sellerId) {
  const reviews = await db.query(
    `${accountCte}
     SELECT r.*, a.name AS reviewer_name, a.role AS reviewer_role
     FROM reviews r
     JOIN accounts a ON r.reviewer_id = a.id
     WHERE r.seller_id = $1
     ORDER BY r.created_at DESC`,
    [sellerId]
  );
  return reviews.rows;
}

async function listReviewsForClient(clientId) {
  const reviews = await db.query(
    `${accountCte}
     SELECT r.*, a.name AS reviewer_name, a.role AS reviewer_role
     FROM reviews r
     JOIN accounts a ON r.reviewer_id = a.id
     WHERE r.client_id = $1
     ORDER BY r.created_at DESC`,
    [clientId]
  );
  return reviews.rows;
}

module.exports = {
  TARGETS,
  ReviewValidationError,
  createReview,
  getOrderIfParticipant,
  listOrderReviews,
  listReviewsForClient,
  listReviewsForSeller,
};
