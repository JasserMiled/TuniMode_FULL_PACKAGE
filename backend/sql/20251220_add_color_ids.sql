-- Centralize color references with color_id

-- Listings: migrate colors from text[] to int[]
ALTER TABLE listings ADD COLUMN IF NOT EXISTS color_ids INTEGER[] NOT NULL DEFAULT ARRAY[]::INTEGER[];

UPDATE listings AS l
SET color_ids = COALESCE(
  (
    SELECT ARRAY_AGG(c.id ORDER BY c.id)
    FROM UNNEST(l.colors) AS color_name
    JOIN colors c ON LOWER(c.name) = LOWER(color_name)
  ),
  ARRAY[]::INTEGER[]
)
WHERE l.colors IS NOT NULL;

ALTER TABLE listings DROP COLUMN IF EXISTS colors;
ALTER TABLE listings RENAME COLUMN color_ids TO colors;

-- Listing variants: attach color_id
ALTER TABLE listing_variants
  ADD COLUMN IF NOT EXISTS color_id INTEGER REFERENCES colors(id) ON DELETE SET NULL;

UPDATE listing_variants AS lv
SET color_id = c.id
FROM colors c
WHERE lv.color IS NOT NULL
  AND lv.color_id IS NULL
  AND LOWER(c.name) = LOWER(lv.color);

CREATE INDEX IF NOT EXISTS idx_listing_variants_color_id ON listing_variants (color_id);

-- Cart items: snapshot color_id from variants
ALTER TABLE cart_items
  ADD COLUMN IF NOT EXISTS color_id INTEGER REFERENCES colors(id) ON DELETE SET NULL;

UPDATE cart_items AS ci
SET color_id = lv.color_id
FROM listing_variants lv
WHERE ci.variant_id = lv.id
  AND ci.color_id IS NULL;

CREATE INDEX IF NOT EXISTS idx_cart_items_color_id ON cart_items (color_id);

-- Orders: store color_id snapshot
ALTER TABLE orders
  ADD COLUMN IF NOT EXISTS color_id INTEGER REFERENCES colors(id) ON DELETE SET NULL;

UPDATE orders AS o
SET color_id = COALESCE(lv.color_id, c.id)
FROM listing_variants lv
LEFT JOIN colors c ON LOWER(c.name) = LOWER(o.color)
WHERE o.color_id IS NULL
  AND o.variant_id = lv.id;

CREATE INDEX IF NOT EXISTS idx_orders_color_id ON orders (color_id);

-- Offers: store color_id snapshot
ALTER TABLE offers
  ADD COLUMN IF NOT EXISTS color_id INTEGER REFERENCES colors(id) ON DELETE SET NULL;

CREATE INDEX IF NOT EXISTS idx_offers_color_id ON offers (color_id);
