BEGIN;

DROP TABLE IF EXISTS order_items CASCADE;
DROP TABLE IF EXISTS seller_orders CASCADE;
DROP TABLE IF EXISTS orders CASCADE;

CREATE TABLE orders (
    id SERIAL PRIMARY KEY,
    client_user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    total_amount NUMERIC(10, 2) NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending',
    created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW()
);

CREATE TABLE seller_orders (
    id SERIAL PRIMARY KEY,
    order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    seller_user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    reference TEXT,
    offer_id INTEGER REFERENCES offers(id) ON DELETE SET NULL,
    order_type TEXT NOT NULL DEFAULT 'STANDARD_ORDER',
    shipping_price NUMERIC(10, 2) NOT NULL DEFAULT 0,
    subtotal_products NUMERIC(10, 2) NOT NULL,
    total_amount NUMERIC(10, 2) NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending',
    reception_mode TEXT NOT NULL DEFAULT 'retrait',
    shipping_address TEXT,
    phone TEXT,
    created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW()
);

CREATE TABLE order_items (
    id SERIAL PRIMARY KEY,
    seller_order_id INTEGER NOT NULL REFERENCES seller_orders(id) ON DELETE CASCADE,
    variant_id INTEGER NOT NULL REFERENCES listing_variants(id) ON DELETE RESTRICT,
    quantity INTEGER NOT NULL,
    unit_price NUMERIC(10, 2) NOT NULL,
    total_price NUMERIC(10, 2) NOT NULL,
    created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW()
);

ALTER TABLE reviews
  DROP CONSTRAINT IF EXISTS reviews_order_id_fkey;

ALTER TABLE reviews
  ADD CONSTRAINT reviews_order_id_fkey
  FOREIGN KEY (order_id)
  REFERENCES seller_orders(id)
  ON DELETE SET NULL;

CREATE INDEX IF NOT EXISTS idx_orders_client_user_id ON orders(client_user_id);
CREATE INDEX IF NOT EXISTS idx_seller_orders_order_id ON seller_orders(order_id);
CREATE INDEX IF NOT EXISTS idx_seller_orders_seller_user_id ON seller_orders(seller_user_id);
CREATE INDEX IF NOT EXISTS idx_order_items_seller_order_id ON order_items(seller_order_id);
CREATE INDEX IF NOT EXISTS idx_order_items_variant_id ON order_items(variant_id);

COMMIT;
