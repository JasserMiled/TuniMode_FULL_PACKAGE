// src/models/reviewModel.js
// Lightweight helpers to validate and normalize review payloads so that
// only one target role is ever set.

class ReviewValidationError extends Error {
  constructor(message, status = 400) {
    super(message);
    this.name = "ReviewValidationError";
    this.status = status;
  }
}

function ensureSingleTarget({ clientId, sellerId }) {
  const hasClient = clientId !== null && clientId !== undefined;
  const hasSeller = sellerId !== null && sellerId !== undefined;

  if (hasClient === hasSeller) {
    throw new ReviewValidationError(
      "Une cible client OU vendeur doit être fournie, mais pas les deux",
      400
    );
  }
}

function buildReviewPayload({
  orderId,
  productId,
  reviewerId,
  reviewerRole, // 👈 NOUVEAU
  rating,
  comment,
  clientId = null,
  sellerId = null,
}) {
  ensureSingleTarget({ clientId, sellerId });

  if (!["client", "seller"].includes(reviewerRole)) {
    throw new ReviewValidationError("reviewer_role invalide");
  }

  return {
    order_id: orderId,
    product_id: productId,
    reviewer_id: reviewerId,
    reviewer_role: reviewerRole, // ✅ AJOUT CRUCIAL
    client_id: clientId,
    seller_id: sellerId,
    rating,
    comment: comment || null,
  };
}


module.exports = {
  ReviewValidationError,
  buildReviewPayload,
  ensureSingleTarget,
};
