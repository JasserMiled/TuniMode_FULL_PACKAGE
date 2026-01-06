ALTER TABLE cart_items
  ADD COLUMN IF NOT EXISTS offer_id BIGINT REFERENCES offers(id) ON DELETE SET NULL;

CREATE INDEX IF NOT EXISTS idx_cart_items_offer_id ON cart_items (offer_id);
