// src/routes/listingRoutes.js
const express = require("express");
const db = require("../db");
const { authRequired, requireRole } = require("../middleware/auth");
const { getCategoryWithChildren } = require("../services/categoryService");
const { normalizeColors } = require("../services/colorService");
const { generateListingReference } = require("../services/listingReferenceService");
const jwt = require("jsonwebtoken");
const config = require("../config");
const {
  parsePaginationParams,
  parseFieldsParam,
  applyFieldSelection,
} = require("../utils/pagination");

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
      if (!ids.length) {
        return res.json({ data: [], total: 0, page, pageSize: limit });
      }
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

    const limitParamIdx = idx;
    params.push(limit, offset);

    const countRes = await db.query(
      `SELECT COUNT(*)::INT AS count FROM listings l WHERE ${conditions.join(" AND ")}`,
      params.slice(0, params.length - 2)
    );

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
      LIMIT $${limitParamIdx} OFFSET $${limitParamIdx + 1}
    `;

    const result = await db.query(sql, params);
    const total = Number(countRes.rows[0]?.count) || 0;

    res.json({
      data: applyFieldSelection(result.rows, fields),
      total,
      page,
      pageSize: limit,
    });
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
        const payload = jwt.verify(auth.substring(7), config.jwt.secret);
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
  const listingId = req.params.id;
  let transactionStarted = false;

  try {
    const existingRes = await db.query(
      "SELECT * FROM listings WHERE id = $1",
      [listingId]
    );

    const existing = existingRes.rows[0];
    if (!existing) return res.status(404).json({ message: "Annonce introuvable" });
    if (existing.seller_id !== req.user.id) {
      return res.status(403).json({ message: "Accès refusé" });
    }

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
      status,
      images,
    } = req.body;

    const parsedPrice = price !== undefined ? Number(price) : Number(existing.price);
    if (Number.isNaN(parsedPrice) || parsedPrice < 0) {
      return res.status(400).json({ message: "Prix invalide" });
    }

    let parsedCategoryId = existing.category_id;
    if (category_id !== undefined) {
      if (category_id === null || category_id === "") {
        parsedCategoryId = null;
      } else {
        const candidate = Number(category_id);
        if (!Number.isInteger(candidate) || candidate <= 0) {
          return res.status(400).json({ message: "Catégorie invalide" });
        }
        parsedCategoryId = candidate;
      }
    }

    const parsedSizes = normalizeStringArray(sizes ?? existing.sizes);
    const parsedColors = await normalizeColors(
      normalizeStringArray(colors ?? existing.colors)
    );

    const deliveryAvailable =
      delivery_available !== undefined
        ? Boolean(delivery_available)
        : existing.delivery_available;

    const allowedStatuses = ["active", "paused", "deleted"];
    const normalizedStatus = status
      ? String(status).toLowerCase()
      : existing.status;

    if (normalizedStatus && !allowedStatuses.includes(normalizedStatus)) {
      return res.status(400).json({ message: "Statut invalide" });
    }

    const gender = parsedCategoryId
      ? await deriveGenderFromCategory(parsedCategoryId)
      : existing.gender;

    await db.query("BEGIN");
    transactionStarted = true;

    const result = await db.query(
      `UPDATE listings
       SET title = $1,
           description = $2,
           price = $3,
           sizes = $4,
           colors = $5,
           condition = $6,
           category_id = $7,
           city = $8,
           delivery_available = $9,
           gender = $10,
           status = $11,
           updated_at = NOW()
       WHERE id = $12
       RETURNING *`,
      [
        title ?? existing.title,
        description ?? existing.description,
        parsedPrice,
        parsedSizes,
        parsedColors,
        condition ?? existing.condition,
        parsedCategoryId,
        city ?? existing.city,
        deliveryAvailable,
        gender,
        normalizedStatus,
        listingId,
      ]
    );

    if (Array.isArray(images)) {
      await db.query("DELETE FROM listing_images WHERE listing_id = $1", [listingId]);

      if (images.length) {
        const values = images.map((_, idx) => `($1,$${idx * 2 + 2},$${idx * 2 + 3})`);
        const params = [listingId, ...images.flatMap((url, idx) => [url, idx])];

        await db.query(
          `INSERT INTO listing_images (listing_id, url, sort_order)
           VALUES ${values.join(",")}`,
          params
        );
      }
    }

    await db.query("COMMIT");
    transactionStarted = false;

    res.json(result.rows[0]);
  } catch (err) {
    if (transactionStarted) {
      await db.query("ROLLBACK");
    }

    console.error("Failed to update listing", err);
    const statusCode = err.statusCode || err.status || 500;
    res.status(statusCode).json({ message: err.message || "Erreur serveur" });
  }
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
