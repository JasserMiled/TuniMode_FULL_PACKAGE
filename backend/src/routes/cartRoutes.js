const express = require("express");
const { z } = require("zod");
const { authRequired, requireRole } = require("../middleware/auth");
const { mapBody } = require("../middleware/mapBody");
const { validate } = require("../middleware/validation");
const {
  addSchema,
  removeSchema,
  syncSchema,
} = require("../schemas/cart.schema");
const {
  addToCart,
  checkoutClassic,
  checkoutOffer,
  getCartItems,
  removeFromCart,
  syncCart,
} = require("../services/cartService");
const { sendOrderCreationNotifications } = require("../services/orderNotificationService");

const router = express.Router();

const toPositiveInt = z.preprocess((val) => {
  const num = Number(val);
  return Number.isNaN(num) ? val : num;
}, z.number().int().positive());

const toPositiveNumber = z.preprocess((val) => {
  const num = Number(val);
  return Number.isNaN(num) ? val : Number(num.toFixed(2));
}, z.number().positive());

const checkoutClassicSchema = z.object({
  variant_ids: z.array(toPositiveInt).min(1),
  delivery_modes: z.record(z.enum(["retrait", "livraison"])).optional(),
  delivery_addresses: z.record(z.string()).optional(),
  delivery_phones: z.record(z.string()).optional(),
  payment_modes: z.record(z.enum(["main_propre", "en_ligne"])).optional(),
});

const checkoutOfferSchema = z.object({
  variant_id: toPositiveInt,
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

router.post("/add", mapBody({ variantId: "variant_id" }), validate(addSchema), async (req, res) => {
  try {
    const items = await addToCart({
      userId: req.user.id,
      variantId: req.body.variant_id,
      quantity: req.body.quantity,
    });
    res.status(201).json({ items });
  } catch (err) {
    console.error(err);
    res.status(err.status || 500).json({ message: err.message || "Erreur serveur" });
  }
});

router.delete(
  "/remove",
  mapBody({ variantId: "variant_id" }),
  validate(removeSchema),
  async (req, res) => {
    try {
      const items = await removeFromCart({
        userId: req.user.id,
        variantId: req.body.variant_id,
      });
      res.json({ items });
    } catch (err) {
      console.error(err);
      res.status(err.status || 500).json({ message: err.message || "Erreur serveur" });
    }
  }
);

router.post("/sync", mapBody({ variantId: "variant_id" }), validate(syncSchema), async (req, res) => {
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
      variantIds: req.body.variant_ids,
      deliveryModes: req.body.delivery_modes,
      deliveryAddresses: req.body.delivery_addresses,
      deliveryPhones: req.body.delivery_phones,
      paymentModes: req.body.payment_modes,
    });
    try {
      await sendOrderCreationNotifications({
        buyerId: req.user.id,
        buyerEmail: req.user.email,
        sellerOrders: result.orders,
      });
    } catch (notifyError) {
      console.error("Order creation email failed", notifyError);
    }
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
      variantId: req.body.variant_id,
      offeredPrice: req.body.offered_price,
    });
    res.status(201).json(result);
  } catch (err) {
    console.error(err);
    res.status(err.status || 500).json({ message: err.message || "Erreur serveur" });
  }
});

module.exports = router;
