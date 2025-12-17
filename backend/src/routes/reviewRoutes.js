const express = require("express");
const { authRequired } = require("../middleware/auth");
const {
  createReview,
  getOrderIfParticipant,
  listOrderReviews,
  listReviewsForUser, // 👈 IMPORTANT
} = require("../services/reviewService");

const { ReviewValidationError } = require("../models/reviewModel");

const router = express.Router();

/* =========================
   POST review
========================= */
router.post("/", authRequired, async (req, res) => {
  try {
    const { order_id, rating, comment } = req.body;

    const review = await createReview({
      orderId: order_id,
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
router.get("/order/:orderId", authRequired, async (req, res) => {
  try {
    await getOrderIfParticipant(req.params.orderId, req.user.id);
    const reviews = await listOrderReviews(req.params.orderId);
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

    const rawLimit = req.query.limit ? Number(req.query.limit) : null;
    const rawOffset = req.query.offset ? Number(req.query.offset) : null;
    const hasPagination = Number.isInteger(rawLimit) && rawLimit > 0;

    const limit = hasPagination ? rawLimit : null;
    const offset = hasPagination && Number.isInteger(rawOffset) && rawOffset >= 0
      ? rawOffset
      : 0;

    const reviews = await listReviewsForUser(userId, {
      limit: hasPagination ? limit : undefined,
      offset: hasPagination ? offset : undefined,
    });
    res.json(reviews);
  } catch (err) {
    console.error("REVIEWS USER ERROR =", err);
    res.status(500).json({ message: "Erreur serveur" });
  }
});

module.exports = router;
