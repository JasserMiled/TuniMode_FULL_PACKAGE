BEGIN;

ALTER TABLE orders
  ADD COLUMN IF NOT EXISTS reference TEXT;

ALTER TABLE orders
  DROP CONSTRAINT IF EXISTS orders_reference_unique;

UPDATE orders
SET reference = CONCAT(
  'TN-ORD-',
  TO_CHAR(COALESCE(created_at, NOW()), 'DDMMYYYY'),
  '-',
  LPAD(id::TEXT, 6, '0')
);

ALTER TABLE orders
  ALTER COLUMN reference SET NOT NULL;

ALTER TABLE orders
  ADD CONSTRAINT orders_reference_unique UNIQUE (reference);

ALTER TABLE seller_orders
  ADD COLUMN IF NOT EXISTS reference TEXT;

ALTER TABLE seller_orders
  DROP CONSTRAINT IF EXISTS seller_orders_reference_unique;

ALTER TABLE seller_orders
  DROP CONSTRAINT IF EXISTS seller_orders_order_seller_unique;

WITH ordered AS (
  SELECT
    so.id,
    CONCAT(
      o.reference,
      '-S',
      LPAD(
        ROW_NUMBER() OVER (PARTITION BY so.order_id ORDER BY so.created_at, so.id)::TEXT,
        2,
        '0'
      )
    ) AS reference_value
  FROM seller_orders so
  JOIN orders o ON o.id = so.order_id
)
UPDATE seller_orders so
SET reference = ordered.reference_value
FROM ordered
WHERE so.id = ordered.id;

ALTER TABLE seller_orders
  ALTER COLUMN reference SET NOT NULL;

ALTER TABLE seller_orders
  ADD CONSTRAINT seller_orders_reference_unique UNIQUE (reference);

ALTER TABLE seller_orders
  ADD CONSTRAINT seller_orders_order_seller_unique UNIQUE (order_id, seller_user_id);

COMMIT;
