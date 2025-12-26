-- Listing variants (size + color) and cart/order updates
CREATE TABLE IF NOT EXISTS listing_variants (
  id BIGSERIAL PRIMARY KEY,
  listing_id BIGINT NOT NULL REFERENCES listings(id) ON DELETE CASCADE,
  sku TEXT UNIQUE,
  color TEXT NOT NULL,
  size TEXT NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW(),
  UNIQUE (listing_id, color, size)
);

CREATE INDEX IF NOT EXISTS idx_listing_variants_listing_id ON listing_variants (listing_id);
CREATE INDEX IF NOT EXISTS idx_listing_variants_sku ON listing_variants (sku);

ALTER TABLE cart_items ADD COLUMN IF NOT EXISTS variant_id BIGINT;
ALTER TABLE cart_items DROP CONSTRAINT IF EXISTS cart_items_user_id_product_id_key;
ALTER TABLE cart_items DROP COLUMN IF EXISTS product_id;
ALTER TABLE cart_items
  ADD CONSTRAINT cart_items_variant_id_fkey
  FOREIGN KEY (variant_id) REFERENCES listing_variants(id) ON DELETE CASCADE;
ALTER TABLE cart_items ALTER COLUMN variant_id SET NOT NULL;
CREATE UNIQUE INDEX IF NOT EXISTS cart_items_user_variant_unique ON cart_items (user_id, variant_id);
DROP INDEX IF EXISTS idx_cart_items_product_id;
CREATE INDEX IF NOT EXISTS idx_cart_items_variant_id ON cart_items (variant_id);

ALTER TABLE orders ADD COLUMN IF NOT EXISTS variant_id BIGINT;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS variant_sku TEXT;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS variant_color TEXT;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS variant_size TEXT;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS variant_price NUMERIC(10,2);
