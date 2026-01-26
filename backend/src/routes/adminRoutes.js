// src/routes/adminRoutes.js
const express = require("express");
const db = require("../db");
const { authRequired, requireRole } = require("../middleware/auth");

const router = express.Router();

const getPeriodSettings = (period) => {
  const normalized = ["day", "month", "year", "all"].includes(period) ? period : "month";

  if (normalized === "day") {
    return {
      normalized,
      labelExpr: "to_char(date_trunc('day', created_at), 'YYYY-MM-DD')",
      interval: "INTERVAL '30 days'",
    };
  }

  if (normalized === "year") {
    return {
      normalized,
      labelExpr: "to_char(date_trunc('year', created_at), 'YYYY')",
      interval: "INTERVAL '5 years'",
    };
  }

  if (normalized === "all") {
    return {
      normalized,
      labelExpr: "to_char(date_trunc('month', created_at), 'YYYY-MM')",
      interval: null,
    };
  }

  return {
    normalized: "month",
    labelExpr: "to_char(date_trunc('month', created_at), 'YYYY-MM')",
    interval: "INTERVAL '12 months'",
  };
};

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

router.use(
  authRequired,
  requireRole("admin", "support", "superadmin", "finance", "readonly")
);

router.get("/dashboard", async (req, res) => {
  const { period: rawPeriod = "month" } = req.query;
  const { normalized: period, labelExpr, interval } = getPeriodSettings(
    String(rawPeriod).toLowerCase()
  );
  const listingDateFilter = interval ? `AND l.created_at >= NOW() - ${interval}` : "";
  const ordersDateFilter = interval ? `AND so.created_at >= NOW() - ${interval}` : "";
  const accountsDateFilter = interval ? `AND u.created_at >= NOW() - ${interval}` : "";

  try {
    const [
      listingsTotalsRes,
      listingsBucketsRes,
      ordersTotalsRes,
      ordersFulfillmentRes,
      ordersByStatusRes,
      ordersBucketsRes,
      revenueTotalRes,
      revenueBreakdownRes,
      revenueBucketsRes,
      accountsTotalsRes,
      accountsBucketsRes,
    ] = await Promise.all([
      db.query(
        `
        SELECT
          COUNT(*)::INT AS total,
          COUNT(*) FILTER (WHERE l.status = 'active')::INT AS active,
          COUNT(*) FILTER (WHERE l.status = 'deleted')::INT AS deleted
        FROM listings l
        WHERE 1=1
        ${listingDateFilter}
        `
      ),
      db.query(
        `
        SELECT
          ${labelExpr} AS label,
          COUNT(*)::INT AS total,
          COUNT(*) FILTER (WHERE l.status = 'active')::INT AS active,
          COUNT(*) FILTER (WHERE l.status = 'deleted')::INT AS deleted
        FROM listings l
        WHERE 1=1
        ${listingDateFilter}
        GROUP BY label
        ORDER BY label ASC
        `
      ),
      db.query(
        `
        SELECT COUNT(*)::INT AS total
        FROM seller_orders so
        WHERE 1=1
        ${ordersDateFilter}
        `
      ),
      db.query(
        `
        SELECT
          COUNT(*) FILTER (WHERE so.reception_mode = 'livraison')::INT AS delivery,
          COUNT(*) FILTER (WHERE so.reception_mode = 'retrait')::INT AS pickup
        FROM seller_orders so
        WHERE 1=1
        ${ordersDateFilter}
        `
      ),
      db.query(
        `
        SELECT so.status, COUNT(*)::INT AS count
        FROM seller_orders so
        WHERE 1=1
        ${ordersDateFilter}
        GROUP BY so.status
        `
      ),
      db.query(
        `
        SELECT
          ${labelExpr.replace("created_at", "so.created_at")} AS label,
          so.status,
          COUNT(*)::INT AS count
        FROM seller_orders so
        WHERE 1=1
        ${ordersDateFilter}
        GROUP BY label, so.status
        ORDER BY label ASC
        `
      ),
      db.query(
        `
        SELECT COALESCE(SUM(so.total_amount), 0)::FLOAT AS total
        FROM seller_orders so
        WHERE 1=1
        ${ordersDateFilter}
        `
      ),
      db.query(
        `
        SELECT
          COALESCE(
            SUM(CASE WHEN so.status = 'completed' THEN so.total_amount ELSE 0 END),
            0
          )::FLOAT AS completed_total,
          COALESCE(
            SUM(CASE WHEN so.status = 'returned' THEN so.total_amount ELSE 0 END),
            0
          )::FLOAT AS returned_total,
          COALESCE(
            SUM(CASE WHEN so.reception_mode = 'livraison' THEN so.shipping_price ELSE 0 END),
            0
          )::FLOAT AS delivery_total,
          COALESCE(SUM(so.seller_protection_fee + so.platform_fee), 0)::FLOAT AS total_commission,
          COALESCE(SUM(so.seller_protection_fee), 0)::FLOAT AS seller_protection_fee_total,
          COALESCE(SUM(so.platform_fee), 0)::FLOAT AS platform_fee_total
        FROM seller_orders so
        WHERE 1=1
        ${ordersDateFilter}
        `
      ),
      db.query(
        `
        SELECT
          ${labelExpr.replace("created_at", "so.created_at")} AS label,
          COALESCE(SUM(so.total_amount), 0)::FLOAT AS total
        FROM seller_orders so
        WHERE 1=1
        ${ordersDateFilter}
        GROUP BY label
        ORDER BY label ASC
        `
      ),
      db.query(
        `
        SELECT
          COUNT(*)::INT AS total,
          COUNT(*) FILTER (WHERE u.role = 'seller')::INT AS sellers,
          COUNT(*) FILTER (WHERE u.role = 'client')::INT AS buyers,
          COUNT(*) FILTER (WHERE u.role = 'admin')::INT AS admins,
          COUNT(*) FILTER (WHERE u.role = 'support')::INT AS support
        FROM users u
        WHERE 1=1
        ${accountsDateFilter}
        `
      ),
      db.query(
        `
        SELECT
          ${labelExpr.replace("created_at", "u.created_at")} AS label,
          u.role,
          COUNT(*)::INT AS count
        FROM users u
        WHERE 1=1
        ${accountsDateFilter}
        GROUP BY label, u.role
        ORDER BY label ASC
        `
      ),
    ]);

    const listingsTotals = listingsTotalsRes.rows[0] || {
      total: 0,
      active: 0,
      deleted: 0,
    };

    const listingsBuckets = listingsBucketsRes.rows.map((row) => ({
      label: row.label,
      total: Number(row.total) || 0,
      active: Number(row.active) || 0,
      deleted: Number(row.deleted) || 0,
    }));

    const ordersByStatus = ordersByStatusRes.rows.reduce((acc, row) => {
      if (row.status) {
        acc[row.status] = Number(row.count) || 0;
      }
      return acc;
    }, {});

    const ordersBucketsMap = new Map();
    for (const row of ordersBucketsRes.rows) {
      if (!ordersBucketsMap.has(row.label)) {
        ordersBucketsMap.set(row.label, { label: row.label, total: 0, counts: {} });
      }
      const bucket = ordersBucketsMap.get(row.label);
      bucket.counts[row.status] = Number(row.count) || 0;
      bucket.total += Number(row.count) || 0;
    }

    const revenueTotal = Number(revenueTotalRes.rows[0]?.total) || 0;
    const revenueBreakdown = revenueBreakdownRes.rows[0] || {};
    const revenueBuckets = revenueBucketsRes.rows.map((row) => ({
      label: row.label,
      total: Number(row.total) || 0,
    }));

    const accountsTotals = accountsTotalsRes.rows[0] || {
      total: 0,
      sellers: 0,
      buyers: 0,
      admins: 0,
      support: 0,
    };

    const accountsBucketsMap = new Map();
    for (const row of accountsBucketsRes.rows) {
      if (!accountsBucketsMap.has(row.label)) {
        accountsBucketsMap.set(row.label, {
          label: row.label,
          total: 0,
          sellers: 0,
          buyers: 0,
          admins: 0,
          support: 0,
        });
      }
      const bucket = accountsBucketsMap.get(row.label);
      const count = Number(row.count) || 0;
      if (row.role === "seller") {
        bucket.sellers += count;
      } else if (row.role === "client") {
        bucket.buyers += count;
      } else if (row.role === "admin") {
        bucket.admins += count;
      } else if (row.role === "support") {
        bucket.support += count;
      }
      bucket.total += count;
    }

    res.json({
      listings: {
        total: Number(listingsTotals.total) || 0,
        active: Number(listingsTotals.active) || 0,
        deleted: Number(listingsTotals.deleted) || 0,
        buckets: listingsBuckets,
        period,
      },
      orders: {
        total: Number(ordersTotalsRes.rows[0]?.total) || 0,
        delivery: Number(ordersFulfillmentRes.rows[0]?.delivery) || 0,
        pickup: Number(ordersFulfillmentRes.rows[0]?.pickup) || 0,
        byStatus: ordersByStatus,
        buckets: Array.from(ordersBucketsMap.values()),
        period,
      },
      revenue: {
        total: revenueTotal,
        completedTotal: Number(revenueBreakdown.completed_total) || 0,
        returnedTotal: Number(revenueBreakdown.returned_total) || 0,
        deliveryPaidTotal: Number(revenueBreakdown.delivery_total) || 0,
        totalCommission: Number(revenueBreakdown.total_commission) || 0,
        sellerProtectionFeeTotal:
          Number(revenueBreakdown.seller_protection_fee_total) || 0,
        platformFeeTotal: Number(revenueBreakdown.platform_fee_total) || 0,
        buckets: revenueBuckets,
        period,
      },
      accounts: {
        total: Number(accountsTotals.total) || 0,
        sellers: Number(accountsTotals.sellers) || 0,
        buyers: Number(accountsTotals.buyers) || 0,
        admins: Number(accountsTotals.admins) || 0,
        support: Number(accountsTotals.support) || 0,
        buckets: Array.from(accountsBucketsMap.values()),
        period,
      },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Erreur serveur" });
  }
});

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
