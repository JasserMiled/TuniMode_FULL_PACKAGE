-- Keep reviews visible even if related orders or listings are removed
BEGIN;

-- Add and backfill the order reference directly on reviews
ALTER TABLE reviews
  ADD COLUMN IF NOT EXISTS order_reference TEXT;

UPDATE reviews r
SET order_reference = COALESCE(o.reference, CONCAT('ORD-', r.order_id))
FROM orders o
WHERE r.order_id = o.id
  AND r.order_reference IS NULL;

-- Ensure legacy rows without an order still have a reference value
UPDATE reviews
SET order_reference = COALESCE(order_reference, CONCAT('ORD-', order_id))
WHERE order_reference IS NULL;

ALTER TABLE reviews
  ALTER COLUMN order_reference SET NOT NULL;

-- Keep reviews when orders or listings are deleted
ALTER TABLE reviews
  ALTER COLUMN order_id DROP NOT NULL,
  ALTER COLUMN product_id DROP NOT NULL;

ALTER TABLE reviews DROP CONSTRAINT IF EXISTS reviews_order_id_fkey;
ALTER TABLE reviews DROP CONSTRAINT IF EXISTS reviews_product_id_fkey;

ALTER TABLE reviews
  ADD CONSTRAINT reviews_order_id_fkey FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE SET NULL,
  ADD CONSTRAINT reviews_product_id_fkey FOREIGN KEY (product_id) REFERENCES listings(id) ON DELETE SET NULL;

COMMIT;
