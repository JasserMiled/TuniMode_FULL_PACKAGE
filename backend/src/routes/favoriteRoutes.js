// src/routes/favoriteRoutes.js
const express = require("express");
const db = require("../db");
const { authRequired } = require("../middleware/auth");
const {
  parsePaginationParams,
  parseFieldsParam,
  applyFieldSelection,
} = require("../utils/pagination");

const router = express.Router();

/**
 * GET /api/favorites/me
 */
router.get("/me", authRequired, async (req, res) => {
  try {
    const { page, limit, offset } = parsePaginationParams(req.query);
    const listingsFields = parseFieldsParam(req.query.fields, [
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
      "is_deleted",
      "category_name",
      "seller_name",
      "images",
    ]);
    const sellerFields = parseFieldsParam(req.query.seller_fields, [
      "seller_id",
      "user_id",
      "name",
      "email",
      "phone",
      "address",
      "business_name",
      "avatar_url",
    ]);

    const [listingCountRes, favoriteListings, favoriteSellerCountRes, favoriteSellers] =
      await Promise.all([
        db.query(
          `SELECT COUNT(*)::INT AS count FROM favorites WHERE user_id = $1`,
          [req.user.id]
        ),
        db.query(
          `SELECT
            l.*,
            l.status = 'deleted' AS is_deleted,
            c.name AS category_name,
            COALESCE(
              s.shop_name,
              CONCAT_WS(' ', u.first_name, u.last_name)
            ) AS seller_name,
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
          FROM favorites f
          JOIN listings l ON f.listing_id = l.id
          LEFT JOIN sellers s ON l.seller_id = s.id
          LEFT JOIN users u ON u.id = s.user_id
          LEFT JOIN categories c ON l.category_id = c.id
          WHERE f.user_id = $1
          ORDER BY f.created_at DESC
          LIMIT $2 OFFSET $3`,
          [req.user.id, limit, offset]
        ),
        db.query(
          `SELECT COUNT(*)::INT AS count FROM favorite_sellers WHERE user_id = $1`,
          [req.user.id]
        ),
        db.query(
          `SELECT
             s.id AS seller_id,
             u.id AS user_id,
             COALESCE(s.shop_name, CONCAT_WS(' ', u.first_name, u.last_name)) AS name,
             u.email,
             u.phone,
             u.address,
             s.shop_name AS business_name,
             u.avatar_url
           FROM favorite_sellers fs
           JOIN sellers s ON fs.seller_id = s.id
           JOIN users u ON u.id = s.user_id
           WHERE fs.user_id = $1
           ORDER BY fs.created_at DESC
           LIMIT $2 OFFSET $3`,
          [req.user.id, limit, offset]
        ),
      ]);

    const listingsTotal = Number(listingCountRes.rows[0]?.count) || 0;
    const sellersTotal = Number(favoriteSellerCountRes.rows[0]?.count) || 0;

    res.json({
      listings: {
        data: applyFieldSelection(favoriteListings.rows, listingsFields),
        total: listingsTotal,
        page,
        pageSize: limit,
      },
      sellers: {
        data: applyFieldSelection(favoriteSellers.rows, sellerFields),
        total: sellersTotal,
        page,
        pageSize: limit,
      },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Erreur serveur" });
  }
});

/**
 * POST /api/favorites/listings/:listingId
 */
router.post("/listings/:listingId", authRequired, async (req, res) => {
  try {
    const listingId = req.params.listingId;
    await db.query(
      `INSERT INTO favorites (user_id, listing_id)
       VALUES ($1,$2)
       ON CONFLICT DO NOTHING`,
      [req.user.id, listingId]
    );
    res.status(201).json({ message: "Annonce ajoutée aux favoris" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Erreur serveur" });
  }
});

/**
 * DELETE /api/favorites/listings/:listingId
 */
router.delete("/listings/:listingId", authRequired, async (req, res) => {
  try {
    const listingId = req.params.listingId;
    await db.query(
      `DELETE FROM favorites WHERE user_id = $1 AND listing_id = $2`,
      [req.user.id, listingId]
    );
    res.json({ message: "Annonce retirée des favoris" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Erreur serveur" });
  }
});

/**
 * POST /api/favorites/sellers/:sellerId
 */
router.post("/sellers/:sellerId", authRequired, async (req, res) => {
  try {
    const sellerId = req.params.sellerId;
    await db.query(
      `INSERT INTO favorite_sellers (user_id, seller_id)
       VALUES ($1,$2)
       ON CONFLICT DO NOTHING`,
      [req.user.id, sellerId]
    );
    res.status(201).json({ message: "Vendeur ajouté aux favoris" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Erreur serveur" });
  }
});

/**
 * DELETE /api/favorites/sellers/:sellerId
 */
router.delete("/sellers/:sellerId", authRequired, async (req, res) => {
  try {
    const sellerId = req.params.sellerId;
    await db.query(
      `DELETE FROM favorite_sellers WHERE user_id = $1 AND seller_id = $2`,
      [req.user.id, sellerId]
    );
    res.json({ message: "Vendeur retiré des favoris" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Erreur serveur" });
  }
});

module.exports = router;
