const express = require("express");
const { z } = require("zod");
const db = require("../db");
const { authRequired, requireRole } = require("../middleware/auth");
const { validate } = require("../middleware/validation");
const { notifyBuyer, notifySeller } = require("../services/emailService");
const { createOrderWithItems } = require("../services/orderCreationService");
const { updateOrderStatus } = require("../services/orderService");
const {
  parsePaginationParams,
  parseFieldsParam,
  applyFieldSelection,
} = require("../utils/pagination");

const router = express.Router();

const toPositiveInt = z.preprocess((val) => {
  const num = Number(val);
  return Number.isNaN(num) ? val : num;
}, z.number().int().positive());

const toOptionalString = z.preprocess((val) => {
  if (val === undefined || val === null) return val;
  const trimmed = String(val).trim();
  return trimmed;
}, z.string().optional().nullable());

const toOptionalPositiveNumber = z.preprocess((val) => {
  if (val === undefined || val === null || val === "") return val;
  const num = Number(val);
  return Number.isNaN(num) ? val : Number(num.toFixed(2));
}, z.number().positive().optional());

const allowedOrderTypes = ["STANDARD_ORDER", "OFFER_ORDER"];

const orderCreateSchema = z
  .object({
    variant_id: toPositiveInt,
    quantity: z
      .preprocess((val) => {
        if (val === undefined || val === null || val === "") return 1;
        const num = Number(val);
        return Number.isNaN(num) ? val : num;
      }, z.number().int().min(1))
      .default(1),
    reception_mode: z
      .preprocess((val) => (val ? String(val).toLowerCase() : "retrait"), z.enum(["livraison", "retrait"]))
      .default("retrait"),
    buyer_note: toOptionalString,
    shipping_address: toOptionalString,
    phone: toOptionalString,
    order_type: z
      .preprocess((val) => (val ? String(val).toUpperCase() : "STANDARD_ORDER"), z.enum(allowedOrderTypes))
      .default("STANDARD_ORDER"),
    proposed_total_amount: toOptionalPositiveNumber,
  })
  .superRefine((data, ctx) => {
    if (data.reception_mode === "livraison") {
      if (!data.shipping_address) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["shipping_address"],
          message: "Adresse requise pour la livraison",
        });
      }
      if (!data.phone) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["phone"],
          message: "Téléphone requis pour la livraison",
        });
      }
    } else {
      data.shipping_address = null;
      data.phone = null;
    }

    if (data.order_type === "OFFER_ORDER") {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["order_type"],
        message: "Les commandes avec offre ne sont pas encore prises en charge.",
      });
    }
  });

/* ============================================================
   POST /api/orders
   Client crée une commande
============================================================ */
router.post("/", authRequired, requireRole("client"), validate(orderCreateSchema), async (req, res) => {
  try {
    const {
      variant_id,
      quantity,
      reception_mode,
      buyer_note,
      shipping_address,
      phone,
    } = req.body;

    const variantRes = await db.query(
      `
      SELECT lv.id AS variant_id,
             lv.sku AS variant_sku,
             lv.color_id AS variant_color_id,
             c.name AS variant_color_name,
             c.hex_code AS variant_color_hex_code,
             lv.size AS variant_size,
             l.id AS listing_id,
             l.seller_id,
             l.price,
             l.delivery_available AS shipping_enabled,
             l.title,
             l.reference_code,
             l.status
      FROM listing_variants lv
      LEFT JOIN colors c ON c.id = lv.color_id
      JOIN listings l ON l.id = lv.listing_id
      WHERE lv.id = $1
      `,
      [variant_id]
    );
    const variant = variantRes.rows[0];

    if (!variant) {
      return res.status(404).json({ message: "Variante introuvable" });
    }

    if (variant.status && variant.status !== "active") {
      return res.status(400).json({ message: "Cette annonce n'est pas disponible pour commande." });
    }

    const unitPrice = Number(variant.price);
    if (!Number.isFinite(unitPrice) || unitPrice <= 0) {
      return res.status(400).json({ message: "Produit non commandable" });
    }

    const deliveryModes = {
      [variant_id]: reception_mode,
    };
    const deliveryAddresses = {
      [variant_id]: shipping_address,
    };
    const deliveryPhones = {
      [variant_id]: phone,
    };

    const { sellerOrders } = await db.withTransaction((client) =>
      createOrderWithItems({
        clientId: req.user.id,
        items: [{ variant_id, quantity }],
        variantsById: new Map([[Number(variant.variant_id), variant]]),
        deliveryModes,
        deliveryAddresses,
        deliveryPhones,
        client,
      })
    );

    const createdSellerOrder = sellerOrders[0];

    // Emails
    const buyerEmailRes = await db.query(
      "SELECT email FROM users WHERE id = $1",
      [req.user.id]
    );
    const sellerEmailRes = await db.query(
      "SELECT email FROM users WHERE id = $1",
      [variant.seller_id]
    );

    const buyerEmail = buyerEmailRes.rows[0]?.email;
    const sellerEmail = sellerEmailRes.rows[0]?.email;

    try {
      if (buyerEmail) await notifyBuyer(createdSellerOrder, variant.title, buyerEmail);
      if (sellerEmail) await notifySeller(createdSellerOrder, variant.title, sellerEmail);
    } catch (e) {
      console.warn("Email error:", e);
    }

    res.status(201).json(createdSellerOrder);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Erreur serveur" });
  }
});

/* ============================================================
   GET client orders
============================================================ */
const defaultOrderFields = [
  "id",
  "order_id",
  "seller_id",
  "client_id",
  "reference",
  "order_type",
  "shipping_price",
  "subtotal_products",
  "total_amount",
  "status",
  "reception_mode",
  "shipping_address",
  "phone",
  "created_at",
  "items",
];

const fetchSellerOrders = async ({ query = {}, whereClause, params }) => {
  const { page, limit, offset } = parsePaginationParams(query);
  const fields = parseFieldsParam(query.fields, defaultOrderFields);

  const totalRes = await db.query(
    `SELECT COUNT(*)::INT AS count
     FROM seller_orders so
     JOIN orders o ON o.id = so.order_id
     ${whereClause}`,
    params
  );
  const total = Number(totalRes.rows[0]?.count) || 0;

  const result = await db.query(
    `
    SELECT so.id,
           so.order_id,
           so.seller_user_id AS seller_id,
           o.client_user_id AS client_id,
           so.reference,
           so.order_type,
           so.shipping_price,
           so.subtotal_products,
           so.total_amount,
           so.status,
           so.reception_mode,
           so.shipping_address,
           so.phone,
           o.created_at,
           json_agg(
             json_build_object(
               'variant_id', oi.variant_id,
               'listing_id', l.id,
               'listing_title', COALESCE(l.title, 'Annonce supprimée'),
               'listing_reference_code', l.reference_code,
               'quantity', oi.quantity,
               'unit_price', oi.unit_price,
               'total_price', oi.total_price,
               'color', CASE WHEN c.id IS NULL THEN NULL ELSE json_build_object(
                 'id', c.id,
                 'name', c.name,
                 'hex_code', c.hex_code
               ) END,
               'size', lv.size
             )
             ORDER BY oi.id
           ) AS items
    FROM seller_orders so
    JOIN orders o ON o.id = so.order_id
    JOIN order_items oi ON oi.seller_order_id = so.id
    JOIN listing_variants lv ON lv.id = oi.variant_id
    JOIN listings l ON l.id = lv.listing_id
    LEFT JOIN colors c ON c.id = lv.color_id
    ${whereClause}
    GROUP BY so.id, o.id
    ORDER BY o.created_at DESC, so.id DESC
    LIMIT $2 OFFSET $3
    `,
    [...params, limit, offset]
  );

  return {
    data: applyFieldSelection(result.rows, fields),
    total,
    page,
    pageSize: limit,
  };
};

router.get("/buyer", authRequired, requireRole("client"), async (req, res) => {
  try {
    res.json(
      await fetchSellerOrders({
        query: req.query,
        whereClause: "WHERE o.client_user_id = $1",
        params: [req.user.id],
      })
    );
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Erreur serveur" });
  }
});

router.get("/me/client", authRequired, requireRole("client"), async (req, res) => {
  try {
    res.json(
      await fetchSellerOrders({
        query: req.query,
        whereClause: "WHERE o.client_user_id = $1",
        params: [req.user.id],
      })
    );
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Erreur serveur" });
  }
});

// legacy
router.get("/me/buyer", authRequired, requireRole("client"), async (req, res) => {
  try {
    res.json(
      await fetchSellerOrders({
        query: req.query,
        whereClause: "WHERE o.client_user_id = $1",
        params: [req.user.id],
      })
    );
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Erreur serveur" });
  }
});

/* ============================================================
   GET seller orders (UNIFIÉ users)
============================================================ */
router.get("/me/seller", authRequired, requireRole("seller"), async (req, res) => {
  try {
    res.json(
      await fetchSellerOrders({
        query: req.query,
        whereClause: "WHERE so.seller_user_id = $1",
        params: [req.user.id],
      })
    );
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Erreur serveur" });
  }
});

/* ============================================================
   PATCH order status
============================================================ */
router.patch("/:id/status", authRequired, requireRole("client", "seller"), async (req, res) => {
  try {
    const orderId = Number(req.params.id);
    if (Number.isNaN(orderId)) {
      return res.status(400).json({ message: "ID de commande invalide" });
    }

    const updatedOrder = await updateOrderStatus({
      orderId,
      nextStatus: req.body.status,
      role: req.user.role,
      userId: req.user.id,
    });

    res.json(updatedOrder);
  } catch (err) {
    console.error(err);
    if (err.status) {
      return res.status(err.status).json({ message: err.message });
    }
    res.status(500).json({ message: "Erreur serveur" });
  }
});

module.exports = router;
