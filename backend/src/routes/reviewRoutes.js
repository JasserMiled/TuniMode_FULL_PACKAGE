// src/routes/reviewRoutes.js
const express = require("express");
const { authRequired } = require("../middleware/auth");
const {
  ReviewValidationError,
  TARGETS,
  createReview,
  getOrderIfParticipant,
  listOrderReviews,
  listReviewsForClient,
  listReviewsForSeller,
} = require("../services/reviewService");

const router = express.Router();

/**
 * POST /api/reviews
 * Laisse un avis (note + commentaire optionnel) si une commande existe entre les deux utilisateurs.
 */
router.post("/", authRequired, async (req, res) => {
  try {
    const { order_id, rating, comment, targetType, targetId } = req.body;

    const review = await createReview({
      orderId: order_id,
      rating,
      comment,
      targetType,
      targetId,
      reviewer: req.user,
    });

    res.status(201).json(review);
  } catch (err) {
    if (err instanceof ReviewValidationError) {
      return res.status(err.status || 400).json({ message: err.message });
    }
    console.error(err);
    res.status(500).json({ message: "Erreur serveur" });
  }
});

/**
 * GET /api/reviews/order/:orderId
 * Retourne les avis liés à une commande, accessible uniquement par l'acheteur ou le vendeur.
 */
router.get("/order/:orderId", authRequired, async (req, res) => {
  try {
    const orderId = req.params.orderId;
    await getOrderIfParticipant(orderId, req.user.id);

    const reviews = await listOrderReviews(orderId);
    res.json(reviews);
  } catch (err) {
    if (err instanceof ReviewValidationError) {
      const status = err.status || 400;
      return res.status(status).json({ message: err.message });
    }
    console.error(err);
    res.status(500).json({ message: "Erreur serveur" });
  }
});

/**
 * GET /api/reviews/seller/:sellerId
 * Liste les avis reçus par un vendeur (publique).
 */
router.get("/seller/:sellerId", async (req, res) => {
  try {
    const sellerId = req.params.sellerId;
    const reviews = await listReviewsForSeller(sellerId);
    res.json(reviews);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Erreur serveur" });
  }
});

/**
 * GET /api/reviews/client/:clientId
 * Liste les avis reçus par un acheteur (publique).
 */
router.get("/client/:clientId", async (req, res) => {
  try {
    const clientId = req.params.clientId;
    const reviews = await listReviewsForClient(clientId);
    res.json(reviews);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Erreur serveur" });
  }
});

/**
 * GET /api/reviews/user/:userId
 * Route dépréciée : on nécessite désormais un targetType explicite pour éviter les collisions d'ID.
 */
router.get("/user/:userId", async (req, res) => {
  res.status(410).json({
    message:
      "Cette route est dépréciée. Utilisez /api/reviews/seller/:id ou /api/reviews/client/:id pour cibler un rôle explicite.",
    allowedTargetTypes: Object.values(TARGETS),
  });
});

module.exports = router;
