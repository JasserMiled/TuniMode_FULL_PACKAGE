const express = require("express");
const { authRequired, requireNotBlocked } = require("../middleware/auth");
const {
  createReview,
  getSellerOrderIfParticipant,
  listOrderReviews,
  listReviewsForUser, // 👈 IMPORTANT
  countReviewsForUser,
} = require("../services/reviewService");
const {
  parsePaginationParams,
  parseFieldsParam,
  applyFieldSelection,
} = require("../utils/pagination");

const { ReviewValidationError } = require("../models/reviewModel");

const router = express.Router();

/* =========================
   POST review
========================= */
router.post("/", authRequired, requireNotBlocked("client"), async (req, res) => {
  try {
    const { sellerOrderId, rating, comment } = req.body;

    const review = await createReview({
      sellerOrderId,
      rating,
      comment,
      reviewer: req.user,
    });

    res.status(201).json(review);
  } catch (err) {
    if (err instanceof ReviewValidationError) {
      return res.status(err.status).json({ message: err.message });
    }
    console.error(err);
    res.status(500).json({ message: "Erreur serveur" });
  }
});

/* =========================
   GET reviews for order
========================= */
router.get("/order/:sellerOrderId", authRequired, async (req, res) => {
  try {
    const sellerOrderId = Number(req.params.sellerOrderId);
    await getSellerOrderIfParticipant(sellerOrderId, req.user.id);
    const reviews = await listOrderReviews(sellerOrderId);
    res.json(reviews);
  } catch (err) {
    if (err instanceof ReviewValidationError) {
      return res.status(err.status).json({ message: err.message });
    }
    console.error(err);
    res.status(500).json({ message: "Erreur serveur" });
  }
});

/* =========================
   GET reviews for user (PROFIL)
========================= */
router.get("/user/:userId", async (req, res) => {
  try {
    const userId = Number(req.params.userId);
    if (!Number.isInteger(userId) || userId <= 0) {
      return res.status(400).json({ message: "Identifiant utilisateur invalide" });
    }

    const { page, limit, offset } = parsePaginationParams(req.query);
    const allowedFields = [
      "id",
      "rating",
      "comment",
      "reviewerId",
      "orderReference",
      "reviewerAvatarUrl",
      "createdAt",
      "reviewerName",
    ];
    const fields = parseFieldsParam(req.query.fields, allowedFields);

    const [reviews, total] = await Promise.all([
      listReviewsForUser(userId, { limit, offset }),
      countReviewsForUser(userId),
    ]);

    res.json({
      data: applyFieldSelection(reviews, fields),
      total,
      page,
      pageSize: limit,
    });
  } catch (err) {
    console.error("REVIEWS USER ERROR =", err);
    res.status(500).json({ message: "Erreur serveur" });
  }
});

module.exports = router;
