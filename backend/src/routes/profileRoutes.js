// src/routes/profileRoutes.js
const express = require("express");
const db = require("../db");
const { listReviewsForClient, listReviewsForSeller } = require("../services/reviewService");

const router = express.Router();

// These routes are deliberately split by role to avoid ambiguous lookups when
// client IDs and seller IDs collide. Each handler only queries the dedicated
// table for the requested role and never falls back to the other role.

const selectSellerListings = `
  SELECT
    l.*,
    COALESCE(s.shop_name, CONCAT_WS(' ', u.first_name, u.last_name)) AS seller_name,
    c.name AS category_name,
    COALESCE(
      (
        SELECT json_agg(
          json_build_object('url', li.url, 'sort_order', li.sort_order)
          ORDER BY li.sort_order
        )
        FROM listing_images li
        WHERE li.listing_id = l.id
      ),
      '[]'::json
    ) AS images
  FROM listings l
  JOIN sellers s ON l.seller_id = s.id
  JOIN users u ON u.id = s.user_id
  LEFT JOIN categories c ON l.category_id = c.id
  WHERE l.status = 'active' AND l.seller_id = $1
  ORDER BY l.created_at DESC
`;

function parseId(param) {
  const id = Number(param);
  if (!Number.isInteger(id) || id <= 0) return null;
  return id;
}

function mapClient(row) {
  return {
    id: row.id,
    name: row.name,
    role: "client",
    avatarUrl: row.avatar_url,
    address: row.address,
    description: null,
  };
}

function mapSeller(row) {
  return {
    id: row.id,
    name: row.name,
    role: "seller",
    avatarUrl: row.avatar_url,
    address: row.address,
    description: row.description ?? null,
  };
}

// GET /api/clients/:id
// Example: { "id": 12, "name": "Jane Doe", "role": "client", "avatarUrl": "/uploads/jane.png", "address": "Tunis", "description": null }
router.get("/clients/:id", async (req, res) => {
  const clientId = parseId(req.params.id);
  if (!clientId) return res.status(400).json({ message: "Identifiant client invalide" });

  try {
    const { rows } = await db.query(
      `SELECT c.id, COALESCE(c.profile_name, CONCAT_WS(' ', u.first_name, u.last_name)) AS name, u.avatar_url, u.address
       FROM clients c
       JOIN users u ON u.id = c.user_id
       WHERE c.id = $1`,
      [clientId]
    );

    if (!rows[0]) return res.status(404).json({ message: "Client introuvable" });

    res.json(mapClient(rows[0]));
  } catch (err) {
    console.error("Failed to load client profile", err);
    res.status(500).json({ message: "Erreur serveur" });
  }
});

// GET /api/sellers/:id
// Example: { "id": 3, "name": "Shop ABC", "role": "seller", "avatarUrl": "/uploads/shop.png", "address": "Sousse", "description": "Vintage boutique" }
router.get("/sellers/:id", async (req, res) => {
  const sellerId = parseId(req.params.id);
  if (!sellerId) return res.status(400).json({ message: "Identifiant vendeur invalide" });

  try {
    const { rows } = await db.query(
      `SELECT s.id, COALESCE(s.shop_name, CONCAT_WS(' ', u.first_name, u.last_name)) AS name, u.avatar_url, u.address, s.description
       FROM sellers s
       JOIN users u ON u.id = s.user_id
       WHERE s.id = $1`,
      [sellerId]
    );

    if (!rows[0]) return res.status(404).json({ message: "Vendeur introuvable" });

    res.json(mapSeller(rows[0]));
  } catch (err) {
    console.error("Failed to load seller profile", err);
    res.status(500).json({ message: "Erreur serveur" });
  }
});

// GET /api/clients/:id/reviews
router.get("/clients/:id/reviews", async (req, res) => {
  const clientId = parseId(req.params.id);
  if (!clientId) return res.status(400).json({ message: "Identifiant client invalide" });

  try {
    const existsRes = await db.query("SELECT 1 FROM clients WHERE id = $1", [clientId]);
    if (!existsRes.rows[0]) return res.status(404).json({ message: "Client introuvable" });

    const reviews = await listReviewsForClient(clientId);
    res.json(reviews);
  } catch (err) {
    console.error("Failed to load client reviews", err);
    res.status(500).json({ message: "Erreur serveur" });
  }
});

// GET /api/sellers/:id/reviews
router.get("/sellers/:id/reviews", async (req, res) => {
  const sellerId = parseId(req.params.id);
  if (!sellerId) return res.status(400).json({ message: "Identifiant vendeur invalide" });

  try {
    const existsRes = await db.query("SELECT 1 FROM sellers WHERE id = $1", [sellerId]);
    if (!existsRes.rows[0]) return res.status(404).json({ message: "Vendeur introuvable" });

    const reviews = await listReviewsForSeller(sellerId);
    res.json(reviews);
  } catch (err) {
    console.error("Failed to load seller reviews", err);
    res.status(500).json({ message: "Erreur serveur" });
  }
});

// GET /api/sellers/:id/listings
router.get("/sellers/:id/listings", async (req, res) => {
  const sellerId = parseId(req.params.id);
  if (!sellerId) return res.status(400).json({ message: "Identifiant vendeur invalide" });

  try {
    const existsRes = await db.query("SELECT 1 FROM sellers WHERE id = $1", [sellerId]);
    if (!existsRes.rows[0]) return res.status(404).json({ message: "Vendeur introuvable" });

    const listingsRes = await db.query(selectSellerListings, [sellerId]);
    res.json(listingsRes.rows);
  } catch (err) {
    console.error("Failed to load seller listings", err);
    res.status(500).json({ message: "Erreur serveur" });
  }
});

module.exports = router;
