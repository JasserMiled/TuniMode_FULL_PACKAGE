// src/routes/messageRoutes.js
const express = require("express");
const { z } = require("zod");
const db = require("../db");
const { authRequired } = require("../middleware/auth");
const { validate } = require("../middleware/validation");
const {
  parsePaginationParams,
  parseFieldsParam,
  applyFieldSelection,
} = require("../utils/pagination");

const router = express.Router();

const accountCte = `
  WITH accounts AS (
    SELECT
      u.id,
      CONCAT_WS(' ', u.first_name, u.last_name) AS name
    FROM users u
  )
`;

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
