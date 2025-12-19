// src/routes/profileRoutes.js
const express = require("express");
const db = require("../db");
const {
  listReviewsForClient,
  listReviewsForSeller,
} = require("../services/reviewService");

const router = express.Router();

/* -------------------- HELPERS -------------------- */

function parseId(param) {
  const id = Number(param);
  if (!Number.isInteger(id) || id <= 0) return null;
  return id;
}

/* -------------------- GET /api/users/:id -------------------- */
/**
 * Profil public (client ou seller)
 */
router.get("/users/:id", async (req, res) => {
  const userId = Number(req.params.id);
  if (!Number.isInteger(userId) || userId <= 0) {
    return res.status(400).json({ message: "Identifiant invalide1" });
  }

  try {
const { rows } = await db.query(
  `
  SELECT
    u.id,
    COALESCE(
      s.shop_name,
      c.profile_name
    ) AS name,
    u.email,
    u.role,
	  -- 👇 AJOUT ICI
  s.id AS seller_id,
  c.id AS client_id,
    s.description,
	  u.rating,
  u.reviews_count,
    u.phone,
    u.address,
    u.avatar_url
  FROM users u
  LEFT JOIN sellers s ON s.user_id = u.id
  LEFT JOIN clients c ON c.user_id = u.id
  WHERE u.id = $1
  `,
  [userId]
);

    if (!rows[0]) {
      return res.status(404).json({ message: "Utilisateur introuvable" });
    }
console.log("USER ROW =", rows[0]);

    res.json(rows[0]);
  } catch (err) {
    console.error("PROFILE ERROR:", err);
    res.status(500).json({ message: "Impossible de charger le profil utilisateur1" });
  }
});

/* -------------------- GET /api/users/:id/listings -------------------- */
/**
 * Listings publics d’un utilisateur
 * - seller → retourne ses annonces
 * - client → retourne []
 */
// GET /api/users/:id/listings
router.get("/users/:id/listings", async (req, res) => {
  const userId = Number(req.params.id);
  const rawLimit = req.query.limit ? Number(req.query.limit) : null;
  const rawOffset = req.query.offset ? Number(req.query.offset) : null;
  const includeDeleted =
    req.query.include_deleted === "true" || req.query.include_deleted === "1";
  const hasPagination = Number.isInteger(rawLimit) && rawLimit > 0;
  const limit = hasPagination ? rawLimit : null;
  const offset = rawOffset && Number.isInteger(rawOffset) && rawOffset >= 0 ? rawOffset : 0;

  if (!Number.isInteger(userId) || userId <= 0) {
    return res.status(400).json({ message: "Identifiant utilisateur invalide" });
  }

  try {
    // 1️⃣ Vérifier que l'utilisateur existe et est bien seller
    const userRes = await db.query(
      "SELECT id, role FROM users WHERE id = $1",
      [userId]
    );

    const user = userRes.rows[0];

    if (!user) {
      return res.status(404).json({ message: "Utilisateur introuvable" });
    }

    // 👉 Client = pas d'annonces (ce n’est PAS une erreur)
    if (user.role !== "seller") {
      return res.json([]);
    }

    // 2️⃣ Charger les annonces du seller
    const pagination = hasPagination ? " LIMIT $2 OFFSET $3" : "";
    const queryParams = hasPagination ? [userId, limit, offset] : [userId];

    const { rows } = await db.query(
      `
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
      JOIN users u ON u.id = l.seller_id
      LEFT JOIN sellers s ON s.user_id = u.id
      LEFT JOIN categories c ON c.id = l.category_id
      WHERE l.seller_id = $1
        ${includeDeleted ? "" : "AND l.status != 'deleted'"}
      ORDER BY l.created_at DESC${pagination}
      `,
      queryParams
    );

    res.json(rows);
  } catch (err) {
    console.error("Failed to load user listings", err);
    res.status(500).json({ message: "Erreur serveur" });
  }
});


/* -------------------- GET /api/users/:id/reviews -------------------- */
/**
 * Reviews d’un utilisateur
 * - client → reviews reçues comme client
 * - seller → reviews reçues comme vendeur
 */
router.get("/users/:id/reviews", async (req, res) => {
  const userId = parseId(req.params.id);
  if (!userId) {
    return res.status(400).json({ message: "Identifiant invalide2" });
  }

  const rawLimit = req.query.limit ? Number(req.query.limit) : null;
  const rawOffset = req.query.offset ? Number(req.query.offset) : null;
  const hasPagination = Number.isInteger(rawLimit) && rawLimit > 0;

  const limit = hasPagination ? rawLimit : null;
  const offset = hasPagination && Number.isInteger(rawOffset) && rawOffset >= 0
    ? rawOffset
    : 0;

  try {
    const userRes = await db.query(
      "SELECT role FROM users WHERE id = $1",
      [userId]
    );

    if (!userRes.rows[0]) {
      return res.status(404).json({ message: "Utilisateur introuvable" });
    }

    let reviews = [];

    if (userRes.rows[0].role === "seller") {
      reviews = await listReviewsForSeller(userId, {
        limit: hasPagination ? limit : undefined,
        offset: hasPagination ? offset : undefined,
      });
    } else {
      reviews = await listReviewsForClient(userId, {
        limit: hasPagination ? limit : undefined,
        offset: hasPagination ? offset : undefined,
      });
    }

    res.json(reviews);
  } catch (err) {
    console.error("Failed to load user reviews", err);
    res.status(500).json({ message: "Erreur serveur" });
  }
});

module.exports = router;
