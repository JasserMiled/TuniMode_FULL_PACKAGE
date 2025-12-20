// src/routes/profileRoutes.js
const express = require("express");
const db = require("../db");
const {
  listReviewsForClient,
  listReviewsForSeller,
  countReviewsForUser,
} = require("../services/reviewService");
const {
  parsePaginationParams,
  parseFieldsParam,
  applyFieldSelection,
} = require("../utils/pagination");
const { mergeListingsWithMeta } = require("../services/listingCacheService");

const router = express.Router();

// NB: Keep imports scoped here to avoid circular dependencies in other routes.
const jwt = require("jsonwebtoken");
const config = require("../config");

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

    let isAuthenticated = false;
    const authHeader = req.headers.authorization;
    if (authHeader?.startsWith("Bearer ")) {
      try {
        jwt.verify(authHeader.substring(7), config.jwt.secret);
        isAuthenticated = true;
      } catch (err) {
        // Invalid token should not break public profile access; treat as unauthenticated.
        console.warn("Invalid token on public profile lookup", err?.message);
      }
    }

    const userProfile = { ...rows[0] };
    if (!isAuthenticated) {
      userProfile.email = null;
      userProfile.phone = null;
      userProfile.address = null;
    }

    res.json(userProfile);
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
  const includeDeleted =
    req.query.include_deleted === "true" || req.query.include_deleted === "1";
  const { page, limit, offset } = parsePaginationParams(req.query);
  const allowedFields = [
    "id",
    "seller_id",
    "title",
    "description",
    "price",
    "sizes",
    "colors",
    "gender",
    "condition",
    "category_id",
    "city",
    "delivery_available",
    "reference_code",
    "status",
    "created_at",
    "updated_at",
    "seller_name",
    "category_name",
    "images",
  ];
  const fields = parseFieldsParam(req.query.fields, allowedFields);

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
      return res.json({ data: [], total: 0, page, pageSize: limit });
    }

    // 2️⃣ Charger les annonces du seller
    const countRes = await db.query(
      `
      SELECT COUNT(*)::INT AS count
      FROM listings l
      WHERE l.seller_id = $1
        ${includeDeleted ? "" : "AND l.status != 'deleted'"}
      `,
      [userId]
    );

    const { rows } = await db.query(
      `
      SELECT l.*
      FROM listings l
      WHERE l.seller_id = $1
        ${includeDeleted ? "" : "AND l.status != 'deleted'"}
      ORDER BY l.created_at DESC
      LIMIT $2 OFFSET $3
      `,
      [userId, limit, offset]
    );

    const total = Number(countRes.rows[0]?.count) || 0;
    const listingsWithMeta = await mergeListingsWithMeta(rows);

    res.json({
      data: applyFieldSelection(listingsWithMeta, fields),
      total,
      page,
      pageSize: limit,
    });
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

  const { page, limit, offset } = parsePaginationParams(req.query);
  const allowedFields = [
    "id",
    "rating",
    "comment",
    "reviewerId",
    "orderReference",
    "createdAt",
    "reviewerAvatarUrl",
    "reviewerName",
  ];
  const fields = parseFieldsParam(req.query.fields, allowedFields);

  try {
    const userRes = await db.query(
      "SELECT role FROM users WHERE id = $1",
      [userId]
    );

    if (!userRes.rows[0]) {
      return res.status(404).json({ message: "Utilisateur introuvable" });
    }

    let reviewsPromise;

    if (userRes.rows[0].role === "seller") {
      reviewsPromise = listReviewsForSeller(userId, { limit, offset });
    } else {
      reviewsPromise = listReviewsForClient(userId, { limit, offset });
    }

    const [reviews, total] = await Promise.all([
      reviewsPromise,
      countReviewsForUser(userId),
    ]);

    res.json({
      data: applyFieldSelection(reviews, fields),
      total,
      page,
      pageSize: limit,
    });
  } catch (err) {
    console.error("Failed to load user reviews", err);
    res.status(500).json({ message: "Erreur serveur" });
  }
});

module.exports = router;
