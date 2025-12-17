BEGIN;

------------------------------------------------------------
-- 1. Add and backfill a stable order reference on reviews
------------------------------------------------------------
ALTER TABLE reviews
  ADD COLUMN IF NOT EXISTS order_reference TEXT;

-- Backfill from existing orders when possible
UPDATE reviews r
SET order_reference = o.reference
FROM orders o
WHERE r.order_id = o.id
  AND r.order_reference IS NULL;

-- Ensure legacy rows without an order still have a reference
UPDATE reviews
SET order_reference = CONCAT('ORD-', order_id)
WHERE order_reference IS NULL;

-- Enforce NOT NULL after backfill
ALTER TABLE reviews
  ALTER COLUMN order_reference SET NOT NULL;

------------------------------------------------------------
-- 2. Allow reviews to survive deleted orders / listings
------------------------------------------------------------
ALTER TABLE reviews
  ALTER COLUMN order_id DROP NOT NULL,
  ALTER COLUMN product_id DROP NOT NULL;

------------------------------------------------------------
-- 3. Clean orphan foreign keys BEFORE recreating constraints
------------------------------------------------------------

-- Orphan orders → set to NULL
UPDATE reviews r
SET order_id = NULL
WHERE order_id IS NOT NULL
  AND NOT EXISTS (
    SELECT 1 FROM orders o WHERE o.id = r.order_id
  );

-- Orphan listings → set to NULL
UPDATE reviews r
SET product_id = NULL
WHERE product_id IS NOT NULL
  AND NOT EXISTS (
    SELECT 1 FROM listings l WHERE l.id = r.product_id
  );

------------------------------------------------------------
-- 4. Drop existing foreign key constraints (idempotent)
------------------------------------------------------------
ALTER TABLE reviews DROP CONSTRAINT IF EXISTS reviews_order_id_fkey;
ALTER TABLE reviews DROP CONSTRAINT IF EXISTS reviews_product_id_fkey;

------------------------------------------------------------
-- 5. Recreate foreign keys with ON DELETE SET NULL
------------------------------------------------------------
ALTER TABLE reviews
  ADD CONSTRAINT reviews_order_id_fkey
    FOREIGN KEY (order_id)
    REFERENCES orders(id)
    ON DELETE SET NULL;

ALTER TABLE reviews
  ADD CONSTRAINT reviews_product_id_fkey
    FOREIGN KEY (product_id)
    REFERENCES listings(id)
    ON DELETE SET NULL;

COMMIT;
