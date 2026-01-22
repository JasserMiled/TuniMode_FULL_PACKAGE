BEGIN;

CREATE TABLE IF NOT EXISTS seller_monthly_commissions (
  seller_user_id INTEGER NOT NULL REFERENCES sellers(user_id) ON DELETE RESTRICT,
  commission_month DATE NOT NULL,
  total_sales NUMERIC(12, 2) NOT NULL DEFAULT 0,
  total_orders INTEGER NOT NULL DEFAULT 0,
  seller_protection_total NUMERIC(12, 2) NOT NULL DEFAULT 0,
  platform_fee_total NUMERIC(12, 2) NOT NULL DEFAULT 0,
  total_commission NUMERIC(12, 2) NOT NULL DEFAULT 0,
  is_paid BOOLEAN NOT NULL DEFAULT FALSE,
  paid_at TIMESTAMP NULL,
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  CONSTRAINT seller_monthly_commissions_month_chk
    CHECK (commission_month = date_trunc('month', commission_month)::date),
  CONSTRAINT seller_monthly_commissions_totals_chk
    CHECK (total_commission = seller_protection_total + platform_fee_total),
  CONSTRAINT seller_monthly_commissions_paid_chk
    CHECK ((is_paid = FALSE AND paid_at IS NULL) OR (is_paid = TRUE AND paid_at IS NOT NULL)),
  CONSTRAINT seller_monthly_commissions_total_orders_chk CHECK (total_orders >= 0),
  CONSTRAINT seller_monthly_commissions_total_sales_chk CHECK (total_sales >= 0),
  UNIQUE (seller_user_id, commission_month)
);

CREATE INDEX IF NOT EXISTS idx_seller_monthly_commissions_seller_month
  ON seller_monthly_commissions (seller_user_id, commission_month DESC);
CREATE INDEX IF NOT EXISTS idx_seller_monthly_commissions_month
  ON seller_monthly_commissions (commission_month);
CREATE INDEX IF NOT EXISTS idx_seller_monthly_commissions_paid
  ON seller_monthly_commissions (is_paid);

CREATE OR REPLACE FUNCTION prevent_commission_mutation() RETURNS TRIGGER AS $$
BEGIN
  IF NEW.seller_user_id IS DISTINCT FROM OLD.seller_user_id
    OR NEW.commission_month IS DISTINCT FROM OLD.commission_month
    OR NEW.total_sales IS DISTINCT FROM OLD.total_sales
    OR NEW.total_orders IS DISTINCT FROM OLD.total_orders
    OR NEW.seller_protection_total IS DISTINCT FROM OLD.seller_protection_total
    OR NEW.platform_fee_total IS DISTINCT FROM OLD.platform_fee_total
    OR NEW.total_commission IS DISTINCT FROM OLD.total_commission
    OR NEW.created_at IS DISTINCT FROM OLD.created_at
  THEN
    RAISE EXCEPTION 'Commission records are immutable';
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_prevent_commission_mutation ON seller_monthly_commissions;
CREATE TRIGGER trg_prevent_commission_mutation
BEFORE UPDATE ON seller_monthly_commissions
FOR EACH ROW
EXECUTE FUNCTION prevent_commission_mutation();

CREATE OR REPLACE FUNCTION generate_seller_monthly_commissions(
  target_month DATE DEFAULT date_trunc('month', NOW())::date
) RETURNS INTEGER AS $$
DECLARE
  inserted_count INTEGER := 0;
BEGIN
  IF target_month IS NULL THEN
    target_month := date_trunc('month', NOW())::date;
  END IF;

  INSERT INTO seller_monthly_commissions (
    seller_user_id,
    commission_month,
    total_sales,
    total_orders,
    seller_protection_total,
    platform_fee_total,
    total_commission
  )
  SELECT
    so.seller_user_id,
    date_trunc('month', so.created_at)::date AS commission_month,
    COALESCE(SUM(so.subtotal_products), 0)::NUMERIC(12, 2) AS total_sales,
    COUNT(*)::INT AS total_orders,
    COALESCE(SUM(so.seller_protection_fee), 0)::NUMERIC(12, 2) AS seller_protection_total,
    COALESCE(SUM(so.platform_fee), 0)::NUMERIC(12, 2) AS platform_fee_total,
    COALESCE(SUM(so.seller_protection_fee + so.platform_fee), 0)::NUMERIC(12, 2) AS total_commission
  FROM seller_orders so
  WHERE so.status = 'completed'
    AND date_trunc('month', so.created_at)::date = target_month
  GROUP BY so.seller_user_id, date_trunc('month', so.created_at)::date
  ON CONFLICT (seller_user_id, commission_month) DO NOTHING;

  GET DIAGNOSTICS inserted_count = ROW_COUNT;
  RETURN inserted_count;
END;
$$ LANGUAGE plpgsql;

COMMIT;
