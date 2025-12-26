const express = require("express");
const { z } = require("zod");
const { authRequired, requireRole } = require("../middleware/auth");
const { validate } = require("../middleware/validation");
const {
  addToCart,
  checkoutClassic,
  checkoutOffer,
  getCartItems,
  removeFromCart,
  syncCart,
} = require("../services/cartService");

const router = express.Router();

const toPositiveInt = z.preprocess((val) => {
  const num = Number(val);
  return Number.isNaN(num) ? val : num;
}, z.number().int().positive());

const toPositiveNumber = z.preprocess((val) => {
  const num = Number(val);
  return Number.isNaN(num) ? val : Number(num.toFixed(2));
}, z.number().positive());

const addSchema = z.object({
  product_id: toPositiveInt,
  quantity: z
    .preprocess((val) => {
      if (val === undefined || val === null || val === "") return 1;
      const num = Number(val);
      return Number.isNaN(num) ? val : num;
    }, z.number().int().min(1))
    .default(1),
});

const removeSchema = z.object({
  product_id: toPositiveInt,
});

const syncSchema = z.object({
  items: z
    .array(
      z.object({
        product_id: toPositiveInt,
        quantity: z
          .preprocess((val) => {
            if (val === undefined || val === null || val === "") return 1;
            const num = Number(val);
            return Number.isNaN(num) ? val : num;
          }, z.number().int().min(1))
          .default(1),
      })
    )
    .default([]),
});

const checkoutClassicSchema = z.object({
  product_ids: z.array(toPositiveInt).min(1),
});

const checkoutOfferSchema = z.object({
  product_id: toPositiveInt,
  offered_price: toPositiveNumber,
});

router.use(authRequired, requireRole("client"));

router.get("/", async (req, res) => {
  try {
    const items = await getCartItems(req.user.id);
    res.json({ items });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Erreur serveur" });
  }
});

router.post("/add", validate(addSchema), async (req, res) => {
  try {
    const items = await addToCart({
      userId: req.user.id,
      productId: req.body.product_id,
      quantity: req.body.quantity,
    });
    res.status(201).json({ items });
  } catch (err) {
    console.error(err);
    res.status(err.status || 500).json({ message: err.message || "Erreur serveur" });
  }
});

router.delete("/remove", validate(removeSchema), async (req, res) => {
  try {
    const items = await removeFromCart({
      userId: req.user.id,
      productId: req.body.product_id,
    });
    res.json({ items });
  } catch (err) {
    console.error(err);
    res.status(err.status || 500).json({ message: err.message || "Erreur serveur" });
  }
});

router.post("/sync", validate(syncSchema), async (req, res) => {
  try {
    const items = await syncCart({
      userId: req.user.id,
      localItems: req.body.items,
    });
    res.json({ items });
  } catch (err) {
    console.error(err);
    res.status(err.status || 500).json({ message: err.message || "Erreur serveur" });
  }
});

router.post("/checkout/classic", validate(checkoutClassicSchema), async (req, res) => {
  try {
    const result = await checkoutClassic({
      userId: req.user.id,
      productIds: req.body.product_ids,
    });
    res.status(201).json({
      orders: result.orders,
      items: result.remaining,
    });
  } catch (err) {
    console.error(err);
    res.status(err.status || 500).json({ message: err.message || "Erreur serveur" });
  }
});

router.post("/checkout/offer", validate(checkoutOfferSchema), async (req, res) => {
  try {
    const result = await checkoutOffer({
      userId: req.user.id,
      productId: req.body.product_id,
      offeredPrice: req.body.offered_price,
    });
    res.status(201).json(result);
  } catch (err) {
    console.error(err);
    res.status(err.status || 500).json({ message: err.message || "Erreur serveur" });
  }
});

module.exports = router;
