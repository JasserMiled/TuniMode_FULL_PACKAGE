class ReviewValidationError extends Error {
  constructor(message, status = 400) {
    super(message);
    this.name = "ReviewValidationError";
    this.status = status;
  }
}

function buildReviewPayload({
  orderId,
  productId,
  reviewerId,
  reviewedUserId,
  reviewedRole,
  rating,
  comment,
  orderReference,
}) {
  return {
    order_id: orderId,
    order_reference: orderReference,
    product_id: productId,
    reviewer_id: reviewerId,
    reviewed_user_id: reviewedUserId, // 👈 profil noté
    reviewed_role: reviewedRole,       // CLIENT ou SELLER
    rating,
    comment: comment || null,
  };
}

module.exports = {
  ReviewValidationError,
  buildReviewPayload,
};
