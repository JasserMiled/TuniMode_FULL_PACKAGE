BEGIN;

ALTER TABLE sellers
ADD COLUMN IF NOT EXISTS total_revenue NUMERIC(12, 2) NOT NULL DEFAULT 0;

CREATE TABLE IF NOT EXISTS platform_fee_config (
  id SERIAL PRIMARY KEY,
  seller_protection_percent NUMERIC(5, 2) NOT NULL DEFAULT 1.00,
  platform_fee_percent NUMERIC(5, 2) NOT NULL DEFAULT 5.00,
  commissions_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT NOW()
);

INSERT INTO platform_fee_config (
  id,
  seller_protection_percent,
  platform_fee_percent,
  commissions_enabled,
  created_at
)
SELECT 1, 1.00, 5.00, TRUE, NOW()
WHERE NOT EXISTS (SELECT 1 FROM platform_fee_config WHERE id = 1);

ALTER TABLE seller_orders
ADD COLUMN IF NOT EXISTS seller_protection_fee NUMERIC(12, 2) NOT NULL DEFAULT 0,
ADD COLUMN IF NOT EXISTS platform_fee NUMERIC(12, 2) NOT NULL DEFAULT 0,
ADD COLUMN IF NOT EXISTS seller_net_amount NUMERIC(12, 2) NOT NULL DEFAULT 0;

CREATE OR REPLACE FUNCTION compute_order_fees() RETURNS TRIGGER AS $$
DECLARE
  config_seller_protection_percent NUMERIC(5, 2);
  config_platform_fee_percent NUMERIC(5, 2);
  config_commissions_enabled BOOLEAN;
  seller_total_revenue NUMERIC(12, 2);
  subtotal NUMERIC(12, 2);
BEGIN
  subtotal := ROUND(COALESCE(NEW.subtotal_products, 0), 2);

  SELECT seller_protection_percent,
         platform_fee_percent,
         commissions_enabled
  INTO config_seller_protection_percent,
       config_platform_fee_percent,
       config_commissions_enabled
  FROM platform_fee_config
  WHERE id = 1;

  IF config_seller_protection_percent IS NULL THEN
    config_seller_protection_percent := 1.00;
    config_platform_fee_percent := 5.00;
    config_commissions_enabled := TRUE;
  END IF;

  SELECT total_revenue
  INTO seller_total_revenue
  FROM sellers
  WHERE user_id = NEW.seller_user_id;

  seller_total_revenue := COALESCE(seller_total_revenue, 0);

  IF NOT config_commissions_enabled OR seller_total_revenue < 1000 THEN
    NEW.seller_protection_fee := 0;
    NEW.platform_fee := 0;
    NEW.seller_net_amount := subtotal;
  ELSE
    NEW.seller_protection_fee := ROUND(
      subtotal * config_seller_protection_percent / 100,
      2
    );
    NEW.platform_fee := ROUND(subtotal * config_platform_fee_percent / 100, 2);
    NEW.seller_net_amount := ROUND(
      subtotal - NEW.seller_protection_fee - NEW.platform_fee,
      2
    );
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION update_seller_total_revenue() RETURNS TRIGGER AS $$
BEGIN
  IF NEW.status = 'completed' AND (OLD.status IS DISTINCT FROM NEW.status) THEN
    UPDATE sellers
    SET total_revenue = total_revenue + ROUND(COALESCE(NEW.subtotal_products, 0), 2)
    WHERE user_id = NEW.seller_user_id;
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_compute_order_fees ON seller_orders;
CREATE TRIGGER trg_compute_order_fees
BEFORE INSERT OR UPDATE OF subtotal_products ON seller_orders
FOR EACH ROW
EXECUTE FUNCTION compute_order_fees();

DROP TRIGGER IF EXISTS trg_update_seller_total_revenue ON seller_orders;
CREATE TRIGGER trg_update_seller_total_revenue
AFTER UPDATE OF status ON seller_orders
FOR EACH ROW
EXECUTE FUNCTION update_seller_total_revenue();

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'seller_orders_net_amount_chk'
  ) THEN
    ALTER TABLE seller_orders
    ADD CONSTRAINT seller_orders_net_amount_chk
    CHECK (
      seller_net_amount = subtotal_products - seller_protection_fee - platform_fee
    );
  END IF;
END;
$$;

COMMIT;
