// src/routes/listingRoutes.js
const express = require("express");
const db = require("../db");
const { authRequired, requireRole } = require("../middleware/auth");
const { getCategoryWithChildren } = require("../services/categoryService");
const { normalizeColors } = require("../services/colorService");
const { generateListingReference } = require("../services/listingReferenceService");
const jwt = require("jsonwebtoken");
require("dotenv").config();

const router = express.Router();

/* -------------------- HELPERS -------------------- */

const allowedGenders = ["homme", "femme", "enfant", "unisexe"];

const normalizeGender = (gender) => {
  if (!gender) return null;
  const g = String(gender).toLowerCase();
  return allowedGenders.includes(g) ? g : null;
};

const genderByRootSlug = {
  hommes: "homme",
  femmes: "femme",
  enfants: "enfant",
};

async function getSellerForUser(userId) {
  const { rows } = await db.query(
    "SELECT shop_name, created_at FROM sellers WHERE user_id = $1",
    [userId]
  );
  return rows[0] || {}; // ⚠️ optionnel
}

async function deriveGenderFromCategory(categoryId) {
  if (!categoryId) return null;

  const result = await db.query(
    `
    WITH RECURSIVE tree AS (
      SELECT id, slug, parent_id FROM categories WHERE id = $1
      UNION ALL
      SELECT c.id, c.slug, c.parent_id
      FROM categories c
      JOIN tree t ON c.id = t.parent_id
    )
    SELECT slug FROM tree WHERE parent_id IS NULL LIMIT 1
    `,
    [categoryId]
  );

  const rootSlug = result.rows[0]?.slug?.toLowerCase();
  return genderByRootSlug[rootSlug] || null;
}

const normalizeStringArray = (value) => {
  if (value === undefined || value === null) return [];
  if (Array.isArray(value)) {
    return value.map(v => String(v).trim()).filter(Boolean);
  }
  if (typeof value === "string") {
    return value.split(",").map(v => v.trim()).filter(Boolean);
  }
  return [];
};

/* -------------------- GET /api/listings -------------------- */

router.get("/", async (req, res) => {
  try {
    const { q, category_id, city, min_price, max_price, gender } = req.query;

    const conditions = ["l.status = 'active'"];
    const params = [];
    let idx = 1;

    if (q) {
      conditions.push(`(LOWER(l.title) LIKE $${idx} OR LOWER(l.description) LIKE $${idx})`);
      params.push(`%${q.toLowerCase()}%`);
      idx++;
    }

    if (category_id) {
      const ids = await getCategoryWithChildren(Number(category_id));
      if (!ids.length) return res.json([]);
      conditions.push(`l.category_id = ANY($${idx})`);
      params.push(ids);
      idx++;
    }

    if (city) {
      conditions.push(`LOWER(l.city) = $${idx}`);
      params.push(city.toLowerCase());
      idx++;
    }

    if (min_price) {
      conditions.push(`l.price >= $${idx}`);
      params.push(min_price);
      idx++;
    }

    if (max_price) {
      conditions.push(`l.price <= $${idx}`);
      params.push(max_price);
      idx++;
    }

    const normalizedGender = normalizeGender(gender);
    if (normalizedGender) {
      conditions.push(`LOWER(l.gender) = $${idx}`);
      params.push(normalizedGender);
      idx++;
    }

    const limit = Math.min(Number(req.query.limit) || 15, 100);
    const offset = Math.max(Number(req.query.offset) || 0, 0);
    params.push(limit, offset);

    const sql = `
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
      LEFT JOIN categories c ON l.category_id = c.id
      WHERE ${conditions.join(" AND ")}
      ORDER BY l.created_at DESC
      LIMIT $${idx} OFFSET $${idx + 1}
    `;

    const result = await db.query(sql, params);
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Erreur serveur" });
  }
});

/* -------------------- GET /api/listings/:id -------------------- */

router.get("/:id", async (req, res) => {
  try {
    const listingRes = await db.query(
      `
      SELECT
        l.*,
        COALESCE(s.shop_name, CONCAT_WS(' ', u.first_name, u.last_name)) AS seller_name,
        u.phone AS seller_phone,
        c.name AS category_name
      FROM listings l
      JOIN users u ON u.id = l.seller_id
      LEFT JOIN sellers s ON s.user_id = u.id
      LEFT JOIN categories c ON l.category_id = c.id
      WHERE l.id = $1
      `,
      [req.params.id]
    );

    const listing = listingRes.rows[0];
    if (!listing) return res.status(404).json({ message: "Annonce introuvable" });

    let isOwner = false;
    const auth = req.headers.authorization;
    if (auth?.startsWith("Bearer ")) {
      try {
        const payload = jwt.verify(auth.substring(7), process.env.JWT_SECRET);
        isOwner = payload?.id === listing.seller_id;
      } catch {}
    }

    if (listing.status === "deleted" && !isOwner) {
      return res.status(404).json({ message: "Annonce supprimée" });
    }

    const images = await db.query(
      "SELECT id, url, sort_order FROM listing_images WHERE listing_id = $1 ORDER BY sort_order",
      [listing.id]
    );

    listing.images = images.rows;
    res.json(listing);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Erreur serveur" });
  }
});

/* -------------------- POST /api/listings -------------------- */

router.post("/", authRequired, requireRole("seller"), async (req, res) => {
  try {
    const {
      title,
      description,
      price,
      sizes,
      colors,
      condition,
      category_id,
      city,
      delivery_available,
      images,
    } = req.body;

    const seller = await getSellerForUser(req.user.id);
    const parsedSizes = normalizeStringArray(sizes);
    const parsedColors = await normalizeColors(normalizeStringArray(colors));
    const gender = await deriveGenderFromCategory(category_id);

    const countRes = await db.query(
      "SELECT COUNT(*) FROM listings WHERE seller_id = $1",
      [req.user.id]
    );

    const referenceCode = generateListingReference(
      seller.shop_name || "",
      req.user.id,
      seller.created_at || new Date(),
      Number(countRes.rows[0].count)
    );

    const listingRes = await db.query(
      `
      INSERT INTO listings
      (seller_id, title, description, price, sizes, colors, gender, condition,
       category_id, city, delivery_available, reference_code)
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12)
      RETURNING *
      `,
      [
        req.user.id,
        title,
        description,
        price,
        parsedSizes,
        parsedColors,
        gender,
        condition,
        category_id || null,
        city || null,
        Boolean(delivery_available),
        referenceCode,
      ]
    );

    const listing = listingRes.rows[0];

    // ✅ FIX FINAL ICI
    if (Array.isArray(images) && images.length > 0) {
      const values = images.map(
        (_, i) => `($1,$${i * 2 + 2},$${i * 2 + 3})`
      );

      const params = [
        listing.id,
        ...images.flatMap((url, i) => [url, i]),
      ];

      await db.query(
        `
        INSERT INTO listing_images (listing_id, url, sort_order)
        VALUES ${values.join(",")}
        `,
        params
      );
    }

    res.status(201).json(listing);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Erreur serveur" });
  }
});


/* -------------------- PUT / DELETE -------------------- */

router.put("/:id", authRequired, requireRole("seller"), async (req, res) => {
  const check = await db.query("SELECT seller_id FROM listings WHERE id = $1", [req.params.id]);
  if (!check.rows[0]) return res.status(404).json({ message: "Annonce introuvable" });
  if (check.rows[0].seller_id !== req.user.id)
    return res.status(403).json({ message: "Accès refusé" });

  const result = await db.query(
    "UPDATE listings SET updated_at = NOW() WHERE id = $1 RETURNING *",
    [req.params.id]
  );
  res.json(result.rows[0]);
});

router.delete("/:id", authRequired, requireRole("seller"), async (req, res) => {
  const check = await db.query("SELECT seller_id FROM listings WHERE id = $1", [req.params.id]);
  if (!check.rows[0]) return res.status(404).json({ message: "Annonce introuvable" });
  if (check.rows[0].seller_id !== req.user.id)
    return res.status(403).json({ message: "Accès refusé" });

  await db.query(
    "UPDATE listings SET status = 'deleted', updated_at = NOW() WHERE id = $1",
    [req.params.id]
  );

  res.json({ message: "Annonce supprimée" });
});

router.delete(
  "/:id/permanent",
  authRequired,
  requireRole("seller"),
  async (req, res) => {
    const check = await db.query("SELECT seller_id FROM listings WHERE id = $1", [
      req.params.id,
    ]);

    if (!check.rows[0]) {
      return res.status(404).json({ message: "Annonce introuvable" });
    }

    if (check.rows[0].seller_id !== req.user.id) {
      return res.status(403).json({ message: "Accès refusé" });
    }

    await db.query("DELETE FROM listings WHERE id = $1", [req.params.id]);

    res.json({ message: "Annonce supprimée définitivement" });
  }
);

module.exports = router;
