// src/routes/messageRoutes.js
const express = require("express");
const { z } = require("zod");
const db = require("../db");
const { authRequired, requireRole } = require("../middleware/auth");
const { validate } = require("../middleware/validation");
const {
  parsePaginationParams,
  parseFieldsParam,
  applyFieldSelection,
} = require("../utils/pagination");
const { generateOrderReference } = require("../services/orderReferenceService");

const addClientAlias = (order) => ({ ...order, client_id: order.buyer_id });

const router = express.Router();

const accountCte = `
  WITH accounts AS (
    SELECT
      u.id,
      CONCAT_WS(' ', u.first_name, u.last_name) AS name
    FROM users u
  )
`;

const toPositiveInt = z.preprocess((val) => {
  const num = Number(val);
  return Number.isNaN(num) ? val : num;
}, z.number().int().positive());

const toPositiveNumber = z.preprocess((val) => {
  const num = Number(val);
  return Number.isNaN(num) ? val : num;
}, z.number().positive());

const toOptionalString = z.preprocess((val) => {
  if (val === undefined || val === null) return val;
  const trimmed = String(val).trim();
  return trimmed;
}, z.string().optional().nullable());

/**
 * POST /api/messages
 */
const messageCreateSchema = z.object({
  listing_id: z.preprocess((val) => {
    if (val === undefined || val === null || val === "") return null;
    const num = Number(val);
    return Number.isNaN(num) ? val : num;
  }, z.number().int().positive().nullable()),
  receiver_id: z.preprocess((val) => {
    const num = Number(val);
    return Number.isNaN(num) ? val : num;
  }, z.number().int().positive()),
  content: z.string().trim().min(1),
});

router.post("/", authRequired, validate(messageCreateSchema), async (req, res) => {
  try {
    const { listing_id, receiver_id, content } = req.body;

    const result = await db.query(
      `INSERT INTO messages (listing_id, sender_id, receiver_id, content)
       VALUES ($1,$2,$3,$4) RETURNING *`,
      [listing_id || null, req.user.id, receiver_id, content]
    );

    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Erreur serveur" });
  }
});

/**
 * POST /api/messages/offer
 */
const offerCreateSchema = z.object({
  listing_id: toPositiveInt,
  quantity: z
    .preprocess((val) => {
      if (val === undefined || val === null || val === "") return 1;
      const num = Number(val);
      return Number.isNaN(num) ? val : num;
    }, z.number().int().min(1))
    .default(1),
  amount: toPositiveNumber,
  note: toOptionalString,
});

router.post(
  "/offer",
  authRequired,
  requireRole("client"),
  validate(offerCreateSchema),
  async (req, res) => {
    try {
      const { listing_id, quantity, amount, note } = req.body;

      const listingRes = await db.query(
        `SELECT l.id,
                l.seller_id,
                l.price,
                l.title,
                l.reference_code,
                s.user_id AS seller_user_id
         FROM listings l
         JOIN sellers s ON l.seller_id = s.id
         WHERE l.id = $1`,
        [listing_id]
      );

      const listing = listingRes.rows[0];
      if (!listing) {
        return res.status(404).json({ message: "Annonce introuvable" });
      }

      if (listing.seller_user_id === req.user.id) {
        return res.status(403).json({ message: "Impossible de faire une offre sur votre propre annonce" });
      }

      const total = Number(listing.price) * quantity;
      const minOffer = Number((total * 0.3).toFixed(2));

      if (amount < minOffer) {
        return res.status(400).json({ message: `Offre trop basse. Minimum requis: ${minOffer.toFixed(2)} DT` });
      }

      const contentParts = [
        `Offre pour "${listing.title}"`,
        `Quantité: ${quantity}`,
        `Prix initial total: ${total.toFixed(2)} DT`,
        `Montant proposé: ${Number(amount).toFixed(2)} DT`,
      ];

      if (note) {
        contentParts.push(`Message: ${note}`);
      }

      let transactionStarted = false;
      try {
        await db.query("BEGIN");
        transactionStarted = true;

        const orderRes = await db.query(
          `
          INSERT INTO orders
          (buyer_id, seller_id, listing_id, listing_title, listing_reference_code,
           quantity, total_amount, reception_mode, shipping_address, phone, color, size, buyer_note)
          VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13)
          RETURNING *
          `,
          [
            req.user.id,
            listing.seller_id,
            listing.id,
            listing.title,
            listing.reference_code || null,
            quantity,
            amount,
            "retrait",
            null,
            null,
            null,
            null,
            note || null,
          ]
        );

        const createdOrder = orderRes.rows[0];
        const reference = generateOrderReference({
          orderId: createdOrder.id,
          sellerId: listing.seller_id,
          clientId: req.user.id,
          createdAt: createdOrder.created_at,
        });

        const withReferenceRes = await db.query(
          `UPDATE orders SET reference = $1 WHERE id = $2 RETURNING *`,
          [reference, createdOrder.id]
        );

        const messageRes = await db.query(
          `INSERT INTO messages (listing_id, sender_id, receiver_id, content)
           VALUES ($1,$2,$3,$4)
           RETURNING *`,
          [listing.id, req.user.id, listing.seller_user_id, contentParts.join("\n")]
        );

        await db.query("COMMIT");
        transactionStarted = false;

        res.status(201).json({
          message: messageRes.rows[0],
          order: addClientAlias({
            ...withReferenceRes.rows[0],
            listing_reference_code: listing.reference_code,
          }),
        });
      } catch (txErr) {
        if (transactionStarted) {
          try {
            await db.query("ROLLBACK");
          } catch (rollbackErr) {
            console.error("Erreur lors du ROLLBACK", rollbackErr);
          }
        }
        console.error(txErr);
        return res.status(500).json({ message: "Erreur serveur" });
      }
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Erreur serveur" });
    }
  }
);

/**
 * GET /api/messages/inbox
 */
router.get("/inbox", authRequired, async (req, res) => {
  try {
    const { page, limit, offset } = parsePaginationParams(req.query);
    const allowedFields = [
      "id",
      "listing_id",
      "sender_id",
      "receiver_id",
      "content",
      "created_at",
      "updated_at",
      "sender_name",
    ];
    const fields = parseFieldsParam(req.query.fields, allowedFields);

    const totalRes = await db.query(
      "SELECT COUNT(*)::INT AS count FROM messages WHERE receiver_id = $1",
      [req.user.id]
    );

    const result = await db.query(
      `${accountCte}
       SELECT m.*, a.name AS sender_name
       FROM messages m
       JOIN accounts a ON m.sender_id = a.id
       WHERE m.receiver_id = $1
       ORDER BY m.created_at DESC
       LIMIT $2 OFFSET $3`,
      [req.user.id, limit, offset]
    );

    const total = Number(totalRes.rows[0]?.count) || 0;

    res.json({ data: applyFieldSelection(result.rows, fields), total, page, pageSize: limit });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Erreur serveur" });
  }
});

/**
 * GET /api/messages/sent
 */
router.get("/sent", authRequired, async (req, res) => {
  try {
    const { page, limit, offset } = parsePaginationParams(req.query);
    const allowedFields = [
      "id",
      "listing_id",
      "sender_id",
      "receiver_id",
      "content",
      "created_at",
      "updated_at",
      "receiver_name",
    ];
    const fields = parseFieldsParam(req.query.fields, allowedFields);

    const totalRes = await db.query(
      "SELECT COUNT(*)::INT AS count FROM messages WHERE sender_id = $1",
      [req.user.id]
    );

    const result = await db.query(
      `${accountCte}
       SELECT m.*, a.name AS receiver_name
       FROM messages m
       JOIN accounts a ON m.receiver_id = a.id
       WHERE m.sender_id = $1
       ORDER BY m.created_at DESC
       LIMIT $2 OFFSET $3`,
      [req.user.id, limit, offset]
    );

    const total = Number(totalRes.rows[0]?.count) || 0;

    res.json({ data: applyFieldSelection(result.rows, fields), total, page, pageSize: limit });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Erreur serveur" });
  }
});

module.exports = router;
