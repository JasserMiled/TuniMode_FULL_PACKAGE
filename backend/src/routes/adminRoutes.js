// src/routes/adminRoutes.js
const express = require("express");
const db = require("../db");
const { authRequired, requireRole } = require("../middleware/auth");

const router = express.Router();

const accountCte = `
  WITH accounts AS (
    SELECT
      u.id,
      CONCAT_WS(' ', u.first_name, u.last_name) AS name,
      u.email,
      u.phone,
      u.avatar_url,
      u.address,
      u.role,
      u.is_blocked,
      s.shop_name AS business_name,
      NULL::TEXT AS business_id,
      s.description,
      NULL::DATE AS date_of_birth,
      u.created_at
    FROM users u
    LEFT JOIN sellers s ON s.user_id = u.id
    LEFT JOIN clients c ON c.user_id = u.id
  )
`;

router.use(authRequired, requireRole("admin"));

router.get("/users", async (req, res) => {
  try {
    const result = await db.query(
      `${accountCte}
       SELECT
         a.id,
         a.name,
       a.email,
       a.phone,
       a.role,
       a.is_blocked,
        a.business_name,
        a.business_id,
        a.description,
         a.date_of_birth,
        a.created_at
      FROM accounts a
      ORDER BY a.created_at DESC
       LIMIT 100`
    );
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Erreur serveur" });
  }
});

router.patch("/users/:id/blocked", async (req, res) => {
  try {
    const userId = Number(req.params.id);
    if (!Number.isInteger(userId) || userId <= 0) {
      return res.status(400).json({ message: "Identifiant utilisateur invalide" });
    }

    const { is_blocked: isBlocked } = req.body;
    if (typeof isBlocked !== "boolean") {
      return res.status(400).json({ message: "Valeur de blocage invalide" });
    }

    const result = await db.query(
      `UPDATE users
       SET is_blocked = $1, updated_at = NOW()
       WHERE id = $2
       RETURNING id, is_blocked`,
      [isBlocked, userId]
    );

    if (!result.rows[0]) {
      return res.status(404).json({ message: "Utilisateur introuvable" });
    }

    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Erreur serveur" });
  }
});

router.get("/listings", async (req, res) => {
  try {
    const result = await db.query(
      `SELECT l.*, COALESCE(s.shop_name, CONCAT_WS(' ', u.first_name, u.last_name)) AS seller_name
       FROM listings l
       JOIN sellers s ON l.seller_id = s.id
       JOIN users u ON u.id = s.user_id
       ORDER BY l.created_at DESC
       LIMIT 200`
    );
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Erreur serveur" });
  }
});

router.patch("/listings/:id/status", async (req, res) => {
  try {
    const { status } = req.body;
    const allowed = ["active", "paused", "deleted"];
    if (!allowed.includes(status)) {
      return res.status(400).json({ message: "Statut invalide" });
    }

    const result = await db.query(
      `UPDATE listings
       SET status = $1, updated_at = NOW()
       WHERE id = $2
       RETURNING *`,
      [status, req.params.id]
    );
    if (!result.rows[0]) {
      return res.status(404).json({ message: "Annonce introuvable" });
    }
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Erreur serveur" });
  }
});

router.get("/categories", async (req, res) => {
  try {
    const result = await db.query(
      `SELECT * FROM categories ORDER BY name ASC`
    );
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Erreur serveur" });
  }
});

router.post("/categories", async (req, res) => {
  try {
    const { name } = req.body;
    const result = await db.query(
      `INSERT INTO categories (name) VALUES ($1) RETURNING *`,
      [name]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Erreur serveur" });
  }
});

module.exports = router;
