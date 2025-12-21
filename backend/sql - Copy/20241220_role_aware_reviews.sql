-- Safely split review targets between clients and sellers to avoid ambiguous IDs
BEGIN;

-- 1) Add explicit target columns
ALTER TABLE reviews
ADD COLUMN IF NOT EXISTS client_id INTEGER,
ADD COLUMN IF NOT EXISTS seller_id INTEGER;

-- 2) Backfill based on the order role so each review targets the correct party
UPDATE reviews r
SET
  seller_id = CASE WHEN o.buyer_id = r.reviewer_id THEN o.seller_id END,
  client_id = CASE WHEN o.seller_id = r.reviewer_id THEN o.buyer_id END
FROM orders o
WHERE r.order_id = o.id
  AND (r.client_id IS NULL OR r.seller_id IS NULL);

DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'reviews' AND column_name = 'reviewee_id'
  ) THEN
    UPDATE reviews r
    SET seller_id = r.reviewee_id
    FROM sellers s
    WHERE r.seller_id IS NULL
      AND r.client_id IS NULL
      AND r.reviewee_id = s.id;

    UPDATE reviews r
    SET client_id = r.reviewee_id
    FROM clients c
    WHERE r.client_id IS NULL
      AND r.seller_id IS NULL
      AND r.reviewee_id = c.id;
  END IF;
END $$;

-- 4) Enforce referential integrity on the new columns
ALTER TABLE reviews
  ADD CONSTRAINT reviews_client_fk FOREIGN KEY (client_id) REFERENCES clients(id) ON DELETE CASCADE,
  ADD CONSTRAINT reviews_seller_fk FOREIGN KEY (seller_id) REFERENCES sellers(id) ON DELETE CASCADE;

-- 5) Ensure exactly one target is set
ALTER TABLE reviews
  ADD CONSTRAINT reviews_single_target_chk
  CHECK (
    (client_id IS NOT NULL AND seller_id IS NULL)
    OR (client_id IS NULL AND seller_id IS NOT NULL)
  );

-- 6) Drop the ambiguous column now that data has been migrated
ALTER TABLE reviews DROP COLUMN IF EXISTS reviewee_id;

-- 7) Index the new target columns for faster lookups
CREATE INDEX IF NOT EXISTS idx_reviews_seller_id ON reviews (seller_id);
CREATE INDEX IF NOT EXISTS idx_reviews_client_id ON reviews (client_id);

COMMIT;
