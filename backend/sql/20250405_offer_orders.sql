-- Introduce offer orders: keep reference total and order type
ALTER TABLE orders
  ADD COLUMN IF NOT EXISTS order_type VARCHAR(20) NOT NULL DEFAULT 'STANDARD_ORDER'
    CHECK (order_type IN ('STANDARD_ORDER', 'OFFER_ORDER'));

ALTER TABLE orders
  ADD COLUMN IF NOT EXISTS default_total_amount NUMERIC(10,2);

ALTER TABLE orders
  ADD COLUMN IF NOT EXISTS proposed_total_amount NUMERIC(10,2);

-- Backfill reference totals
UPDATE orders
SET default_total_amount = COALESCE(default_total_amount, total_amount)
WHERE default_total_amount IS NULL;

-- Align proposed totals for existing offer rows (if any future cases)
UPDATE orders
SET proposed_total_amount = CASE
  WHEN order_type = 'OFFER_ORDER' THEN COALESCE(proposed_total_amount, total_amount)
  ELSE proposed_total_amount
END
WHERE proposed_total_amount IS NULL;

ALTER TABLE orders
  ALTER COLUMN default_total_amount SET NOT NULL;

ALTER TABLE orders
  ALTER COLUMN default_total_amount SET DEFAULT 0;
