const express = require("express");
const { z } = require("zod");

const { authRequired, requireRole } = require("../middleware/auth");
const { validate } = require("../middleware/validation");
const {
  acceptOffer,
  confirmOffer,
  counterOffer,
  createOffer,
  listOffersForUser,
  rejectOffer,
} = require("../services/offerService");

const router = express.Router();

const toPositiveInt = z.preprocess((val) => {
  const num = Number(val);
  return Number.isNaN(num) ? val : num;
}, z.number().int().positive());

const toPositiveNumber = z.preprocess((val) => {
  const num = Number(val);
  return Number.isNaN(num) ? val : Number(num.toFixed(2));
}, z.number().positive());

const toOptionalDate = z.preprocess((val) => {
  if (!val) return null;
  const date = new Date(String(val));
  return Number.isNaN(date.getTime()) ? val : date;
}, z.date().optional().nullable());

const offerCreateSchema = z.object({
  product_id: toPositiveInt,
  color_id: toPositiveInt.optional().nullable(),
  price: toPositiveNumber,
  expires_at: toOptionalDate,
});

const offerCounterSchema = z.object({
  price: toPositiveNumber,
});

router.get("/", authRequired, requireRole("client", "seller"), async (req, res) => {
  try {
    const offers = await listOffersForUser(req.user.id);
    res.json(offers);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Erreur serveur" });
  }
});

router.post(
  "/",
  authRequired,
  requireRole("client"),
  validate(offerCreateSchema),
  async (req, res) => {
    console.log("🔥 POST /offers", req.body);

    try {
      const offer = await createOffer({
        buyerId: req.user.id,
        productId: req.body.product_id,
        colorId: req.body.color_id ?? null,
        price: req.body.price,
        expiresAt: req.body.expires_at,
      });
      res.status(201).json(offer);
    } catch (err) {
      console.error(err);
      if (err.status) {
        return res.status(err.status).json({ message: err.message });
      }
      res.status(500).json({ message: "Erreur serveur" });
    }
  }
);


router.post(
  "/:id/counter",
  authRequired,
  requireRole("client", "seller"),
  validate(offerCounterSchema),
  async (req, res) => {
    try {
      const offerId = Number(req.params.id);
      if (Number.isNaN(offerId)) {
        return res.status(400).json({ message: "ID d'offre invalide" });
      }
      const offer = await counterOffer({
        offerId,
        senderId: req.user.id,
        price: req.body.price,
      });
      res.json(offer);
    } catch (err) {
      console.error(err);
      if (err.status) {
        return res.status(err.status).json({ message: err.message });
      }
      res.status(500).json({ message: "Erreur serveur" });
    }
  }
);

router.post(
  "/:id/accept",
  authRequired,
  requireRole("client", "seller"),
  async (req, res) => {
    try {
      const offerId = Number(req.params.id);
      if (Number.isNaN(offerId)) {
        return res.status(400).json({ message: "ID d'offre invalide" });
      }
      const offer = await acceptOffer({
        offerId,
        senderId: req.user.id,
      });
      res.json(offer);
    } catch (err) {
      console.error(err);
      if (err.status) {
        return res.status(err.status).json({ message: err.message });
      }
      res.status(500).json({ message: "Erreur serveur" });
    }
  }
);

router.post(
  "/:id/reject",
  authRequired,
  requireRole("client", "seller"),
  async (req, res) => {
    try {
      const offerId = Number(req.params.id);
      if (Number.isNaN(offerId)) {
        return res.status(400).json({ message: "ID d'offre invalide" });
      }
      const offer = await rejectOffer({
        offerId,
        senderId: req.user.id,
      });
      res.json(offer);
    } catch (err) {
      console.error(err);
      if (err.status) {
        return res.status(err.status).json({ message: err.message });
      }
      res.status(500).json({ message: "Erreur serveur" });
    }
  }
);

router.post(
  "/:id/confirm",
  authRequired,
  requireRole("client"),
  async (req, res) => {
	    console.log("🔥 POST /offers/:id/confirm", req.params.id);
    try {
      const offerId = Number(req.params.id);
      if (Number.isNaN(offerId)) {
        return res.status(400).json({ message: "ID d'offre invalide" });
      }
      const order = await confirmOffer({
        offerId,
        buyerId: req.user.id,
      });
      res.status(201).json(order);
    } catch (err) {
      console.error(err);
      if (err.status) {
        return res.status(err.status).json({ message: err.message });
      }
      res.status(500).json({ message: "Erreur serveur" });
    }
  }
);

module.exports = router;
