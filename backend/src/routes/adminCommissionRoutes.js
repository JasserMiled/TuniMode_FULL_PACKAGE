const express = require("express");
const db = require("../db");
const { authRequired, requireRole } = require("../middleware/auth");
const {
  formatCommissionRow,
  formatCommissionSummary,
} = require("../utils/commissionDto");

const router = express.Router();

const parseMonthInput = (value) => {
  if (!value) return null;
  const match = String(value).trim().match(/^(\d{4})-(\d{2})$/);
  if (!match) return null;
  return `${match[1]}-${match[2]}-01`;
};

const buildCommissionFilters = ({ month, status, seller }) => {
  const clauses = [];
  const values = [];

  if (month) {
    values.push(month);
    clauses.push(`smc.commission_month = $${values.length}::date`);
  }

  const normalizedStatus = status ? String(status).toLowerCase() : "";
  if (normalizedStatus === "paid") {
    clauses.push("smc.is_paid = TRUE");
  }

  if (normalizedStatus === "unpaid") {
    clauses.push("smc.is_paid = FALSE");
    clauses.push("smc.commission_month >= date_trunc('month', NOW())::date");
  }

  if (normalizedStatus === "overdue") {
    clauses.push("smc.is_paid = FALSE");
    clauses.push("smc.commission_month < date_trunc('month', NOW())::date");
  }

  const sellerSearch = seller ? String(seller).trim() : "";
  if (sellerSearch) {
    const sellerId = Number(sellerSearch);
    if (Number.isInteger(sellerId)) {
      values.push(sellerId);
      clauses.push(`smc.seller_user_id = $${values.length}`);
    } else {
      values.push(`%${sellerSearch}%`);
      clauses.push(
        `(
          CONCAT_WS(' ', u.first_name, u.last_name) ILIKE $${values.length}
          OR u.email ILIKE $${values.length}
          OR s.shop_name ILIKE $${values.length}
        )`
      );
    }
  }

  return {
    whereClause: clauses.length ? `WHERE ${clauses.join(" AND ")}` : "",
    values,
  };
};

router.use(authRequired, requireRole("admin", "support"));

router.get("/", async (req, res) => {
  try {
    const month = parseMonthInput(req.query.month);
    if (req.query.month && !month) {
      return res.status(400).json({ message: "Filtre de mois invalide" });
    }

    const { whereClause, values } = buildCommissionFilters({
      month,
      status: req.query.status,
      seller: req.query.seller,
    });

    const baseFrom = `
      FROM seller_monthly_commissions smc
      JOIN users u ON u.id = smc.seller_user_id
      LEFT JOIN sellers s ON s.user_id = smc.seller_user_id
      ${whereClause}
    `;

    const [commissionsRes, summaryRes] = await Promise.all([
      db.query(
        `
        SELECT
          smc.*,
          u.email AS seller_email,
          CONCAT_WS(' ', u.first_name, u.last_name) AS seller_name,
          s.shop_name,
          CASE
            WHEN smc.is_paid THEN 'paid'
            WHEN smc.commission_month < date_trunc('month', NOW())::date THEN 'overdue'
            ELSE 'unpaid'
          END AS status
        ${baseFrom}
        ORDER BY smc.commission_month DESC, smc.total_commission DESC
        `,
        values
      ),
      db.query(
        `
        SELECT
          COALESCE(SUM(smc.total_commission), 0)::FLOAT AS total_commission,
          COALESCE(
            SUM(smc.total_commission) FILTER (
              WHERE smc.commission_month = date_trunc('month', NOW())::date
            ),
            0
          )::FLOAT AS this_month_commission,
          COALESCE(
            SUM(smc.total_commission) FILTER (WHERE smc.is_paid = FALSE),
            0
          )::FLOAT AS unpaid_commission,
          MAX(smc.paid_at) AS last_payment_date
        ${baseFrom}
        `,
        values
      ),
    ]);

    return res.json({
      summary: formatCommissionSummary(summaryRes.rows[0] ?? {}),
      commissions: commissionsRes.rows.map(formatCommissionRow),
    });
  } catch (err) {
    console.error(err);
    return res
      .status(500)
      .json({ message: "Impossible de charger les commissions" });
  }
});

router.post("/generate", async (req, res) => {
  try {
    const month = parseMonthInput(req.body?.commission_month);
    if (req.body?.commission_month && !month) {
      return res.status(400).json({ message: "Mois de commission invalide" });
    }

    const query = month
      ? "SELECT generate_seller_monthly_commissions($1::date) AS inserted_count"
      : "SELECT generate_seller_monthly_commissions() AS inserted_count";
    const params = month ? [month] : [];

    const result = await db.query(query, params);
    const inserted = Number(result.rows[0]?.inserted_count) || 0;

    return res.json({
      inserted,
      commissionMonth: month,
    });
  } catch (err) {
    console.error(err);
    return res
      .status(500)
      .json({ message: "Impossible de générer les commissions" });
  }
});

router.post("/pay", async (req, res) => {
  try {
    const sellerUserId = Number(req.body?.seller_user_id);
    const month = parseMonthInput(req.body?.commission_month);

    if (!Number.isInteger(sellerUserId) || sellerUserId <= 0 || !month) {
      return res.status(400).json({ message: "Paramètres de paiement invalides" });
    }

    const updateRes = await db.query(
      `
      UPDATE seller_monthly_commissions
      SET is_paid = TRUE,
          paid_at = NOW()
      WHERE seller_user_id = $1
        AND commission_month = $2::date
        AND is_paid = FALSE
      RETURNING *,
        'paid'::TEXT AS status
      `,
      [sellerUserId, month]
    );

    if (updateRes.rows[0]) {
      return res.json(formatCommissionRow(updateRes.rows[0]));
    }

    const existingRes = await db.query(
      `
      SELECT *,
        CASE
          WHEN is_paid THEN 'paid'
          WHEN commission_month < date_trunc('month', NOW())::date THEN 'overdue'
          ELSE 'unpaid'
        END AS status
      FROM seller_monthly_commissions
      WHERE seller_user_id = $1
        AND commission_month = $2::date
      `,
      [sellerUserId, month]
    );

    if (!existingRes.rows[0]) {
      return res.status(404).json({ message: "Commission introuvable" });
    }

    return res.status(409).json({
      message: "Commission déjà payée",
      commission: formatCommissionRow(existingRes.rows[0]),
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Impossible de payer la commission" });
  }
});

module.exports = router;
