BEGIN;

CREATE OR REPLACE FUNCTION refresh_seller_monthly_commission_row(
  target_seller_id INTEGER,
  target_month DATE
) RETURNS VOID AS $$
BEGIN
  IF target_seller_id IS NULL OR target_month IS NULL THEN
    RETURN;
  END IF;

  DELETE FROM seller_monthly_commissions
  WHERE seller_user_id = target_seller_id
    AND commission_month = target_month;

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
    AND so.seller_user_id = target_seller_id
    AND date_trunc('month', so.created_at)::date = target_month
  GROUP BY so.seller_user_id, date_trunc('month', so.created_at)::date;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION trigger_refresh_seller_monthly_commissions() RETURNS TRIGGER AS $$
DECLARE
  target_month DATE;
BEGIN
  IF TG_OP = 'INSERT' THEN
    IF NEW.status = 'completed' THEN
      target_month := date_trunc('month', NEW.created_at)::date;
      PERFORM refresh_seller_monthly_commission_row(NEW.seller_user_id, target_month);
    END IF;

    RETURN NEW;
  END IF;

  IF TG_OP = 'UPDATE' THEN
    IF NEW.status IS DISTINCT FROM OLD.status
      AND (NEW.status = 'completed' OR OLD.status = 'completed') THEN
      target_month := date_trunc('month', NEW.created_at)::date;
      PERFORM refresh_seller_monthly_commission_row(NEW.seller_user_id, target_month);
    END IF;

    RETURN NEW;
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_refresh_seller_monthly_commissions ON seller_orders;
CREATE TRIGGER trg_refresh_seller_monthly_commissions
AFTER INSERT OR UPDATE OF status ON seller_orders
FOR EACH ROW
EXECUTE FUNCTION trigger_refresh_seller_monthly_commissions();

COMMIT;
