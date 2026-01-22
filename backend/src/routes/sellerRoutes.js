const express = require("express");
const db = require("../db");
const { authRequired, requireRole } = require("../middleware/auth");
const {
  parsePaginationParams,
  parseFieldsParam,
  applyFieldSelection,
} = require("../utils/pagination");
const { getColorsByIds } = require("../services/colorService");

const router = express.Router();

const getPeriodSettings = (period) => {
  const normalized = ["day", "month", "year", "all"].includes(period) ? period : "month";

  if (normalized === "day") {
    return {
      normalized,
      labelExpr: "to_char(date_trunc('day', so.created_at), 'YYYY-MM-DD')",
      interval: "INTERVAL '30 days'",
    };
  }

  if (normalized === "year") {
    return {
      normalized,
      labelExpr: "to_char(date_trunc('year', so.created_at), 'YYYY')",
      interval: "INTERVAL '5 years'",
    };
  }

  if (normalized === "all") {
    return {
      normalized,
      labelExpr: "to_char(date_trunc('month', so.created_at), 'YYYY-MM')",
      interval: null,
    };
  }

  return {
    normalized: "month",
    labelExpr: "to_char(date_trunc('month', so.created_at), 'YYYY-MM')",
    interval: "INTERVAL '12 months'",
  };
};

router.get("/me/stats", authRequired, requireRole("seller"), async (req, res) => {
  const sellerId = req.user.id;
  const { period: rawPeriod = "month" } = req.query;
  const { page, limit, offset } = parsePaginationParams(req.query);

  const { normalized: period, labelExpr, interval } = getPeriodSettings(
    String(rawPeriod).toLowerCase()
  );

  const allowedListingFields = [
    "id",
    "title",
    "status",
    "created_at",
    "price",
    "city",
    "delivery_available",
    "accept_offers",
    "reference_code",
    "seller_id",
    "description",
    "sizes",
    "colors",
    "gender",
    "condition",
    "category_id",
    "images",
    "total_orders",
    "orders_by_status",
    "favorites_count",
  ];
  const listingFields = parseFieldsParam(req.query.fields, allowedListingFields);

  try {
    const totalListingsPromise = db.query(
      `SELECT COUNT(*)::INT AS count FROM listings WHERE seller_id = $1`,
      [sellerId]
    );

    const listingsPromise = db.query(
      `
      WITH listing_orders AS (
        SELECT l.id AS listing_id, so.status, COUNT(*)::INT AS count
        FROM seller_orders so
        JOIN order_items oi ON oi.seller_order_id = so.id
        JOIN listing_variants lv ON lv.id = oi.variant_id
        JOIN listings l ON l.id = lv.listing_id
        WHERE so.seller_user_id = $1
        GROUP BY l.id, so.status
      )
      SELECT
        l.id,
        l.title,
        l.status,
        l.created_at,
        l.price,
        l.city,
        l.delivery_available,
        l.accept_offers,
        l.reference_code,
        l.seller_id,
        l.description,
        l.sizes,
        l.colors,
        l.gender,
        l.condition,
        l.category_id,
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
        ) AS images,
        COALESCE(SUM(lo.count), 0)::INT AS total_orders,
        COALESCE(
          (
            SELECT COUNT(*)::INT
            FROM favorites f
            WHERE f.listing_id = l.id
          ),
          0
        ) AS favorites_count,
        COALESCE(
          json_object_agg(lo.status, lo.count) FILTER (WHERE lo.status IS NOT NULL),
          '{}'::json
        ) AS orders_by_status
      FROM listings l
      LEFT JOIN listing_orders lo ON lo.listing_id = l.id
      WHERE l.seller_id = $1
      GROUP BY
        l.id,
        l.title,
        l.status,
        l.created_at,
        l.price,
        l.city,
        l.delivery_available,
        l.accept_offers,
        l.reference_code,
        l.seller_id,
        l.description,
        l.sizes,
        l.colors,
        l.gender,
        l.condition,
        l.category_id
      ORDER BY l.created_at DESC
      LIMIT $2 OFFSET $3
      `,
      [sellerId, limit, offset]
    );

    const ordersDateFilter = interval ? `AND so.created_at >= NOW() - ${interval}` : "";

    const ordersPromise = db.query(
      `
      SELECT ${labelExpr} AS label, so.status, COUNT(*)::INT AS count
      FROM seller_orders so
      WHERE so.seller_user_id = $1
      ${ordersDateFilter}
      GROUP BY label, so.status
      ORDER BY label ASC
      `,
      [sellerId]
    );

    const revenueBucketsPromise = db.query(
      `
      SELECT ${labelExpr} AS label, COALESCE(SUM(so.total_amount), 0)::FLOAT AS total
      FROM seller_orders so
      WHERE so.seller_user_id = $1
      ${ordersDateFilter}
      GROUP BY label
      ORDER BY label ASC
      `,
      [sellerId]
    );

    const totalRevenuePromise = db.query(
      `
      SELECT COALESCE(SUM(so.total_amount), 0)::FLOAT AS total
      FROM seller_orders so
      WHERE so.seller_user_id = $1
      `,
      [sellerId]
    );

    const confirmedRevenuePromise = db.query(
      `
      SELECT
        COALESCE(SUM(so.total_amount), 0)::FLOAT AS gross,
        COALESCE(
          SUM(
            CASE
              WHEN so.reception_mode = 'livraison' THEN so.shipping_price
              ELSE 0
            END
          ),
          0
        )::FLOAT AS shipping_total
      FROM seller_orders so
      WHERE so.seller_user_id = $1
        AND so.status = 'completed'
      `,
      [sellerId]
    );

    const revenueByListingPromise = db.query(
      `
      SELECT
        l.id AS listing_id,
        l.title AS listing_title,
        COALESCE(SUM(oi.total_price), 0)::FLOAT AS total
      FROM order_items oi
      JOIN seller_orders so ON so.id = oi.seller_order_id
      JOIN listing_variants lv ON lv.id = oi.variant_id
      JOIN listings l ON l.id = lv.listing_id
      WHERE so.seller_user_id = $1
      GROUP BY l.id, l.title
      ORDER BY total DESC
      `,
      [sellerId]
    );

    const clientsPromise = db.query(
      `
      SELECT
        o.client_user_id AS client_id,
        COALESCE(
          NULLIF(CONCAT_WS(' ', u.first_name, u.last_name), ''),
          u.email,
          CONCAT('Client #', o.client_user_id)
        ) AS name,
        COUNT(*)::INT AS orders_count
      FROM seller_orders so
      JOIN orders o ON o.id = so.order_id
      LEFT JOIN users u ON u.id = o.client_user_id
      WHERE so.seller_user_id = $1
      GROUP BY o.client_user_id, u.first_name, u.last_name, u.email
      ORDER BY orders_count DESC, name ASC
      LIMIT 200
      `,
      [sellerId]
    );

    const [
      totalListingsRes,
      listingsRes,
      ordersRes,
      clientsRes,
      revenueBucketsRes,
      totalRevenueRes,
      confirmedRevenueRes,
      revenueByListingRes,
    ] = await Promise.all([
      totalListingsPromise,
      listingsPromise,
      ordersPromise,
      clientsPromise,
      revenueBucketsPromise,
      totalRevenuePromise,
      confirmedRevenuePromise,
      revenueByListingPromise,
    ]);

    const ordersBuckets = {};
    for (const row of ordersRes.rows) {
      if (!ordersBuckets[row.label]) {
        ordersBuckets[row.label] = {};
      }
      ordersBuckets[row.label][row.status] = Number(row.count) || 0;
    }

    const totalListings = Number(totalListingsRes.rows[0]?.count) || 0;
    const totalRevenue = Number(totalRevenueRes.rows[0]?.total) || 0;
    const confirmedGross = Number(confirmedRevenueRes.rows[0]?.gross) || 0;
    const confirmedShippingTotal =
      Number(confirmedRevenueRes.rows[0]?.shipping_total) || 0;
    const confirmedNet = confirmedGross - confirmedShippingTotal;
    const listingsWithColors = await Promise.all(
      listingsRes.rows.map(async (listing) => ({
        ...listing,
        colors: await getColorsByIds(listing.colors),
      }))
    );

    res.json({
      listings: {
        data: applyFieldSelection(listingsWithColors, listingFields),
        total: totalListings,
        page,
        pageSize: limit,
      },
      orders: {
        period,
        buckets: Object.keys(ordersBuckets)
          .sort()
          .map((label) => ({
            label,
            counts: ordersBuckets[label],
          })),
      },
      revenues: {
        period,
        total: totalRevenue,
        confirmed_gross: confirmedGross,
        confirmed_net: confirmedNet,
        buckets: revenueBucketsRes.rows.map((row) => ({
          label: row.label,
          total: Number(row.total) || 0,
        })),
        by_listing: revenueByListingRes.rows.map((row) => ({
          listing_id: row.listing_id ?? null,
          title: row.listing_title ?? "Article",
          total: Number(row.total) || 0,
        })),
      },
      clients: clientsRes.rows,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Impossible de charger les statistiques vendeur" });
  }
});

router.patch(
  "/:sellerId/commission-paid",
  authRequired,
  requireRole("admin", "support"),
  async (req, res) => {
    try {
      const sellerId = Number(req.params.sellerId);
      if (!Number.isInteger(sellerId) || sellerId <= 0) {
        return res.status(400).json({ message: "Identifiant vendeur invalide" });
      }

      const { commission_paid: commissionPaid } = req.body;
      if (typeof commissionPaid !== "boolean") {
        return res.status(400).json({ message: "Valeur commission invalide" });
      }

      const result = await db.query(
        `UPDATE sellers
         SET commission_paid = $1, updated_at = NOW()
         WHERE user_id = $2
         RETURNING user_id, commission_paid`,
        [commissionPaid, sellerId]
      );

      if (!result.rows[0]) {
        return res.status(404).json({ message: "Vendeur introuvable" });
      }

      return res.json(result.rows[0]);
    } catch (err) {
      console.error(err);
      return res.status(500).json({ message: "Erreur serveur" });
    }
  }
);

module.exports = router;
