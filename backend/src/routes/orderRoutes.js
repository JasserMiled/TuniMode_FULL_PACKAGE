const express = require("express");
const { z } = require("zod");
const db = require("../db");
const { authRequired, requireRole } = require("../middleware/auth");
const { validate } = require("../middleware/validation");
const { notifyBuyer, notifySeller } = require("../services/emailService");
const { generateOrderReference } = require("../services/orderReferenceService");
const { updateOrderStatus } = require("../services/orderService");
const {
  parsePaginationParams,
  parseFieldsParam,
  applyFieldSelection,
} = require("../utils/pagination");

const router = express.Router();

// compat frontend (client_id attendu)
const addClientAlias = (order) => ({ ...order, client_id: order.buyer_id });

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

    if (data.order_type === "OFFER_ORDER" && (data.proposed_total_amount ?? null) === null) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["proposed_total_amount"],
        message: "Prix proposé requis pour une commande avec offre",
      });
    }
  });

/* ============================================================
   POST /api/orders
   Client crée une commande
============================================================ */
router.post("/", authRequired, requireRole("client"), validate(orderCreateSchema), async (req, res) => {
  let transactionStarted = false;
  try {
    const {
      variant_id,
      quantity,
      reception_mode,
      buyer_note,
      shipping_address,
      phone,
      order_type,
      proposed_total_amount,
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
             l.delivery_price,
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

    const normalizedQuantity = quantity;
    const normalizedMode = reception_mode;
    const normalizedOrderType = order_type || "STANDARD_ORDER";

    const unitPrice = Number(variant.price);
    if (!Number.isFinite(unitPrice) || unitPrice <= 0) {
      return res.status(400).json({ message: "Produit non commandable" });
    }

    const deliveryPrice = Number(variant.delivery_price ?? 0);
    const appliedDeliveryPrice =
      normalizedMode === "livraison" ? deliveryPrice : 0;
    const defaultTotal = Number(
      (unitPrice * normalizedQuantity + appliedDeliveryPrice).toFixed(2)
    );
    let finalTotal = defaultTotal;
    let normalizedProposed = proposed_total_amount ?? null;

    if (normalizedOrderType === "OFFER_ORDER") {
      if (normalizedProposed === null || Number.isNaN(Number(normalizedProposed))) {
        return res.status(400).json({ message: "Prix proposé invalide" });
      }

      normalizedProposed = Number(Number(normalizedProposed).toFixed(2));
      const minimumAllowed = Number((defaultTotal * 0.7).toFixed(2));

      if (normalizedProposed < minimumAllowed) {
        return res.status(400).json({
          message: "Le prix proposé ne peut pas être inférieur à 70% du prix total de la commande.",
        });
      }
      finalTotal = Number((normalizedProposed + appliedDeliveryPrice).toFixed(2));
    } else {
      normalizedProposed = null;
    }

    await db.query("BEGIN");
    transactionStarted = true;

    const orderRes = await db.query(
      `
      INSERT INTO orders
      (buyer_id, seller_id, listing_id, listing_title, listing_reference_code,
       quantity, total_amount, default_total_amount, proposed_total_amount, order_type,
       reception_mode, shipping_address, phone, color, size, buyer_note, delivery_price,
       variant_id, variant_sku, variant_color, variant_size, variant_price, color_id)
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21,$22,$23)
      RETURNING *
      `,
      [
        req.user.id,
        variant.seller_id, // ✅ users.id
        variant.listing_id,
        variant.title,
        variant.reference_code || null,
        normalizedQuantity,
        finalTotal,
        defaultTotal,
        normalizedProposed,
        normalizedOrderType,
        normalizedMode,
        normalizedMode === "livraison" ? shipping_address : null,
        normalizedMode === "livraison" ? phone : null,
        variant.variant_color_name || null,
        variant.variant_size || null,
        buyer_note || null,
        deliveryPrice,
        variant.variant_id,
        variant.variant_sku || null,
        variant.variant_color_name || null,
        variant.variant_size || null,
        unitPrice,
        variant.variant_color_id ?? null,
      ]
    );

    const createdOrder = orderRes.rows[0];
    const reference = generateOrderReference({
      orderId: createdOrder.id,
      sellerId: variant.seller_id,
      clientId: req.user.id,
      createdAt: createdOrder.created_at,
    });

    const withReferenceRes = await db.query(
      `UPDATE orders SET reference = $1 WHERE id = $2 RETURNING *`,
      [reference, createdOrder.id]
    );

    await db.query("COMMIT");
    transactionStarted = false;

    const orderColor = variant.variant_color_id
      ? {
          id: variant.variant_color_id,
          name: variant.variant_color_name,
          hex_code: variant.variant_color_hex_code,
        }
      : null;

    const order = addClientAlias({
      ...withReferenceRes.rows[0],
      listing_reference_code: variant.reference_code,
      color: orderColor,
      variant_color: orderColor,
    });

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
      if (buyerEmail) await notifyBuyer(order, variant.title, buyerEmail);
      if (sellerEmail) await notifySeller(order, variant.title, sellerEmail);
    } catch (e) {
      console.warn("Email error:", e);
    }

    res.status(201).json(order);
  } catch (err) {
    console.error(err);
    try {
      if (transactionStarted) {
        await db.query("ROLLBACK");
      }
    } catch (rollbackErr) {
      console.error("Erreur lors du ROLLBACK", rollbackErr);
    }
    res.status(500).json({ message: "Erreur serveur" });
  }
});

/* ============================================================
   GET client orders
============================================================ */
const defaultOrderFields = [
  "id",
  "buyer_id",
  "seller_id",
  "listing_id",
  "listing_title",
  "listing_reference_code",
  "quantity",
  "total_amount",
  "default_total_amount",
  "proposed_total_amount",
  "delivery_price",
  "variant_id",
  "variant_sku",
  "variant_color",
  "variant_size",
  "variant_price",
  "reception_mode",
  "shipping_address",
  "phone",
  "color",
  "size",
  "buyer_note",
  "status",
  "reference",
  "order_type",
  "offer_id",
  "created_at",
  "updated_at",
  "client_id",
];

const getClientOrders = async (buyerId, query = {}) => {
  const { page, limit, offset } = parsePaginationParams(query);
  const fields = parseFieldsParam(query.fields, defaultOrderFields);

  const totalRes = await db.query(
    `SELECT COUNT(*)::INT AS count FROM orders o WHERE o.buyer_id = $1`,
    [buyerId]
  );
  const total = Number(totalRes.rows[0]?.count) || 0;

  const result = await db.query(
    `
    SELECT o.*,
           COALESCE(o.listing_title, l.title, 'Annonce supprimée') AS listing_title,
           COALESCE(o.listing_reference_code, l.reference_code) AS listing_reference_code,
           c.id AS order_color_id,
           c.name AS order_color_name,
           c.hex_code AS order_color_hex_code
    FROM orders o
    LEFT JOIN listings l ON o.listing_id = l.id
    LEFT JOIN colors c ON c.id = o.color_id
    WHERE o.buyer_id = $1
    ORDER BY o.created_at DESC
    LIMIT $2 OFFSET $3
    `,
    [buyerId, limit, offset]
  );

  const rows = result.rows.map((row) => {
    const color =
      row.order_color_id !== null && row.order_color_id !== undefined
        ? {
            id: row.order_color_id,
            name: row.order_color_name,
            hex_code: row.order_color_hex_code,
          }
        : null;
    return addClientAlias({
      ...row,
      color,
      variant_color: color,
    });
  });

  return {
    data: applyFieldSelection(rows, fields),
    total,
    page,
    pageSize: limit,
  };
};

router.get("/buyer", authRequired, requireRole("client"), async (req, res) => {
  try {
    res.json(await getClientOrders(req.user.id, req.query));
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Erreur serveur" });
  }
});

router.get("/me/client", authRequired, requireRole("client"), async (req, res) => {
  try {
    res.json(await getClientOrders(req.user.id, req.query));
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Erreur serveur" });
  }
});

// legacy
router.get("/me/buyer", authRequired, requireRole("client"), async (req, res) => {
  try {
    res.json(await getClientOrders(req.user.id, req.query));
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
    const { page, limit, offset } = parsePaginationParams(req.query);
    const fields = parseFieldsParam(req.query.fields, defaultOrderFields);
    const userId = req.user.id;

    const totalRes = await db.query(
      "SELECT COUNT(*)::INT AS count FROM orders o WHERE o.seller_id = $1",
      [userId]
    );
    const total = Number(totalRes.rows[0]?.count) || 0;

    const result = await db.query(
      `
      SELECT o.*,
             COALESCE(o.listing_title, l.title, 'Annonce supprimée') AS listing_title,
             COALESCE(o.listing_reference_code, l.reference_code) AS listing_reference_code,
             c.id AS order_color_id,
             c.name AS order_color_name,
             c.hex_code AS order_color_hex_code
      FROM orders o
      LEFT JOIN listings l ON o.listing_id = l.id
      LEFT JOIN colors c ON c.id = o.color_id
      WHERE o.seller_id = $1
      ORDER BY o.created_at DESC
      LIMIT $2 OFFSET $3
      `,
      [userId, limit, offset]
    );

    const rows = result.rows.map((row) => {
      const color =
        row.order_color_id !== null && row.order_color_id !== undefined
          ? {
              id: row.order_color_id,
              name: row.order_color_name,
              hex_code: row.order_color_hex_code,
            }
          : null;
      return addClientAlias({
        ...row,
        color,
        variant_color: color,
      });
    });

    res.json({
      data: applyFieldSelection(rows, fields),
      total,
      page,
      pageSize: limit,
    });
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

    let enrichedOrder = updatedOrder;
    if (updatedOrder?.color_id) {
      const colorRes = await db.query(
        "SELECT id, name, hex_code FROM colors WHERE id = $1",
        [updatedOrder.color_id]
      );
      const color = colorRes.rows[0]
        ? {
            id: colorRes.rows[0].id,
            name: colorRes.rows[0].name,
            hex_code: colorRes.rows[0].hex_code,
          }
        : null;
      enrichedOrder = {
        ...updatedOrder,
        color,
        variant_color: color,
      };
    }

    res.json(addClientAlias(enrichedOrder));
  } catch (err) {
    console.error(err);
    if (err.status) {
      return res.status(err.status).json({ message: err.message });
    }
    res.status(500).json({ message: "Erreur serveur" });
  }
});

module.exports = router;
