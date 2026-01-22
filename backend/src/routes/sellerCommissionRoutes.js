const express = require("express");
const db = require("../db");
const { authRequired, requireRole } = require("../middleware/auth");
const {
  formatCommissionRow,
  formatSellerSummary,
} = require("../utils/commissionDto");

const router = express.Router();

router.use(authRequired, requireRole("seller"));

router.get("/commissions", async (req, res) => {
  try {
    const sellerId = req.user.id;

    const [commissionsRes, summaryRes] = await Promise.all([
      db.query(
        `
        SELECT
          smc.*,
          CASE
            WHEN smc.is_paid THEN 'paid'
            WHEN smc.commission_month < date_trunc('month', NOW())::date THEN 'overdue'
            ELSE 'unpaid'
          END AS status
        FROM seller_monthly_commissions smc
        WHERE smc.seller_user_id = $1
        ORDER BY smc.commission_month DESC
        `,
        [sellerId]
      ),
      db.query(
        `
        SELECT
          COALESCE(SUM(total_commission), 0)::FLOAT AS total_commission,
          COALESCE(
            SUM(total_commission) FILTER (WHERE is_paid = FALSE),
            0
          )::FLOAT AS unpaid_commission,
          MAX(paid_at) AS last_payment_date
        FROM seller_monthly_commissions
        WHERE seller_user_id = $1
        `,
        [sellerId]
      ),
    ]);

    return res.json({
      summary: formatSellerSummary(summaryRes.rows[0] ?? {}),
      commissions: commissionsRes.rows.map(formatCommissionRow),
    });
  } catch (err) {
    console.error(err);
    return res
      .status(500)
      .json({ message: "Impossible de charger vos commissions" });
  }
});

module.exports = router;
