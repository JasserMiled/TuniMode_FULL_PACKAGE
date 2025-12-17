-- Preserve order visibility when listings are removed
BEGIN;

-- Capture listing details directly on the order
ALTER TABLE orders
  ADD COLUMN IF NOT EXISTS listing_title TEXT,
  ADD COLUMN IF NOT EXISTS listing_reference_code TEXT;

-- Backfill stored listing details
UPDATE orders o
SET listing_title = COALESCE(o.listing_title, l.title),
    listing_reference_code = COALESCE(o.listing_reference_code, l.reference_code)
FROM listings l
WHERE o.listing_id = l.id
  AND (o.listing_title IS NULL OR o.listing_reference_code IS NULL);

-- listing_title should always be present for display purposes
ALTER TABLE orders
  ALTER COLUMN listing_title SET NOT NULL;

-- Allow listings to be removed without erasing orders
ALTER TABLE orders DROP CONSTRAINT IF EXISTS orders_listing_id_fkey;
ALTER TABLE orders ALTER COLUMN listing_id DROP NOT NULL;
ALTER TABLE orders
  ADD CONSTRAINT orders_listing_id_fkey
    FOREIGN KEY (listing_id) REFERENCES listings(id) ON DELETE SET NULL;

COMMIT;
