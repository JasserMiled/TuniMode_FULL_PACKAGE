-- Cart items table for client-only carts
CREATE TABLE IF NOT EXISTS cart_items (
  id BIGSERIAL PRIMARY KEY,
  user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  variant_id BIGINT NOT NULL REFERENCES listing_variants(id) ON DELETE CASCADE,
  seller_id BIGINT NOT NULL REFERENCES sellers(id) ON DELETE CASCADE,
  quantity INTEGER NOT NULL DEFAULT 1 CHECK (quantity > 0),
  price NUMERIC(12,2) NOT NULL CHECK (price > 0),
  offer_id BIGINT REFERENCES offers(id) ON DELETE SET NULL,
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, variant_id)
);

CREATE INDEX IF NOT EXISTS idx_cart_items_user_id ON cart_items (user_id);
CREATE INDEX IF NOT EXISTS idx_cart_items_variant_id ON cart_items (variant_id);
CREATE INDEX IF NOT EXISTS idx_cart_items_seller_id ON cart_items (seller_id);

-- Enforce client-only ownership at the DB level.
CREATE OR REPLACE FUNCTION enforce_cart_item_client_role()
RETURNS TRIGGER AS $$
DECLARE
  user_role TEXT;
BEGIN
  SELECT role INTO user_role FROM users WHERE id = NEW.user_id;
  IF user_role IS NULL OR user_role <> 'client' THEN
    RAISE EXCEPTION 'Cart items are restricted to client accounts';
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_cart_items_client_role ON cart_items;
CREATE TRIGGER trg_cart_items_client_role
BEFORE INSERT OR UPDATE ON cart_items
FOR EACH ROW
EXECUTE FUNCTION enforce_cart_item_client_role();
