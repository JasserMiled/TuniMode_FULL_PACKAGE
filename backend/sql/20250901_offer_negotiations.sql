-- Offer negotiations: standalone offers table + offer message timeline
-- Keep classic orders logic intact; only link offers to orders after buyer confirmation.

CREATE TABLE IF NOT EXISTS offers (
  id BIGSERIAL PRIMARY KEY,
  product_id BIGINT NOT NULL REFERENCES listings(id) ON DELETE CASCADE,
  buyer_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  status TEXT NOT NULL
    CHECK (status IN (
      'OFFER_SUBMITTED',
      'COUNTER_OFFER_SENT',
      'OFFER_ACCEPTED',
      'OFFER_REJECTED',
      'OFFER_EXPIRED',
      'WAITING_FOR_BUYER_CONFIRMATION'
    )),
  last_price NUMERIC(12,2) NOT NULL,
  expires_at TIMESTAMP,
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_offers_product_id ON offers (product_id);
CREATE INDEX IF NOT EXISTS idx_offers_buyer_id ON offers (buyer_id);
CREATE INDEX IF NOT EXISTS idx_offers_status ON offers (status);

ALTER TABLE orders
  ADD COLUMN IF NOT EXISTS offer_id BIGINT;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'orders_offer_id_fkey'
  ) THEN
    ALTER TABLE orders
      ADD CONSTRAINT orders_offer_id_fkey
      FOREIGN KEY (offer_id) REFERENCES offers(id) ON DELETE SET NULL;
  END IF;
END $$;

CREATE UNIQUE INDEX IF NOT EXISTS orders_offer_id_unique_idx
  ON orders (offer_id)
  WHERE offer_id IS NOT NULL;

CREATE TABLE IF NOT EXISTS offer_messages (
  id BIGSERIAL PRIMARY KEY,
  offer_id BIGINT NOT NULL REFERENCES offers(id) ON DELETE CASCADE,
  sender_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  price NUMERIC(12,2) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_offer_messages_offer_id ON offer_messages (offer_id);
CREATE INDEX IF NOT EXISTS idx_offer_messages_sender_id ON offer_messages (sender_id);

-- Mark listings as sold after an offer is confirmed.
ALTER TABLE listings
  DROP CONSTRAINT IF EXISTS listings_status_check;

ALTER TABLE listings
  ADD CONSTRAINT listings_status_check
  CHECK (status IN ('active','paused','deleted','sold'));
