-- =============================================================
-- 001_init_schema_v6.sql
-- Complete production schema (PostgreSQL 15+)
-- =============================================================

-- Create database if missing (psql-compatible)
SELECT 'CREATE DATABASE tunimode WITH ENCODING ''UTF8'' LC_COLLATE ''en_US.utf8'' LC_CTYPE ''en_US.utf8'' TEMPLATE template0'
WHERE NOT EXISTS (SELECT 1 FROM pg_database WHERE datname = 'tunimode');
\gexec
\connect tunimode

BEGIN;

-- ----------
-- Extensions
-- ----------
CREATE EXTENSION IF NOT EXISTS citext;

-- ----------
-- Core identities
-- ----------
CREATE TABLE IF NOT EXISTS users (
    id BIGSERIAL PRIMARY KEY,
    email CITEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    first_name VARCHAR(100),
    last_name VARCHAR(100),
    phone VARCHAR(30),
    role VARCHAR(20) NOT NULL
        CHECK (LOWER(role) IN ('seller','client','admin','support','superadmin','finance','readonly')),
    avatar_url TEXT,
    address TEXT,
    city_id BIGINT NOT NULL DEFAULT 1,
    date_of_birth DATE,
    is_blocked BOOLEAN NOT NULL DEFAULT FALSE,
    rating NUMERIC(3,1),
    reviews_count INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS sellers (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL UNIQUE
        REFERENCES users(id) ON DELETE CASCADE ON UPDATE NO ACTION,
    shop_name VARCHAR(255),
    is_verified BOOLEAN NOT NULL DEFAULT FALSE,
    description TEXT,
    shipping_price NUMERIC(12,2),
    free_shipping_threshold NUMERIC(12,2),
    delivery_available BOOLEAN,
    pickup_on_site BOOLEAN,
    payment_in_person BOOLEAN NOT NULL DEFAULT TRUE,
    payment_online BOOLEAN NOT NULL DEFAULT FALSE,
    total_revenue NUMERIC(12,2) NOT NULL DEFAULT 0,
    commission_paid BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX IF NOT EXISTS sellers_shop_name_unique_idx
  ON sellers (LOWER(shop_name))
  WHERE shop_name IS NOT NULL AND btrim(shop_name) <> '';

CREATE TABLE IF NOT EXISTS clients (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL UNIQUE
        REFERENCES users(id) ON DELETE CASCADE ON UPDATE NO ACTION,
    profile_name VARCHAR(255),
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX IF NOT EXISTS clients_profile_name_unique_idx
  ON clients (LOWER(profile_name))
  WHERE profile_name IS NOT NULL AND btrim(profile_name) <> '';

-- ----------
-- Catalog
-- ----------
CREATE TABLE IF NOT EXISTS categories (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    slug VARCHAR(255) NOT NULL UNIQUE,
    parent_id BIGINT REFERENCES categories(id) ON DELETE SET NULL ON UPDATE NO ACTION
);

CREATE TABLE IF NOT EXISTS colors (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(50) NOT NULL UNIQUE,
    hex_code VARCHAR(7)
);

CREATE TABLE IF NOT EXISTS cities (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    slug VARCHAR(255) NOT NULL,
    parent_id BIGINT REFERENCES cities(id) ON DELETE SET NULL ON UPDATE NO ACTION
);
ALTER TABLE cities
ADD CONSTRAINT cities_slug_unique UNIQUE (slug);
CREATE INDEX IF NOT EXISTS idx_cities_parent_id ON cities (parent_id);
CREATE INDEX IF NOT EXISTS idx_cities_name ON cities (name);
CREATE INDEX IF NOT EXISTS idx_cities_slug ON cities (slug);
CREATE INDEX IF NOT EXISTS idx_cities_name_lower ON cities ((LOWER(name)));
CREATE UNIQUE INDEX IF NOT EXISTS cities_parent_name_unique
    ON cities (parent_id, LOWER(name))
    WHERE parent_id IS NOT NULL;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM information_schema.table_constraints
    WHERE table_name = 'users'
      AND constraint_name = 'users_city_id_fkey'
  ) THEN
    ALTER TABLE users
      ADD CONSTRAINT users_city_id_fkey
      FOREIGN KEY (city_id) REFERENCES cities(id) ON DELETE SET NULL ON UPDATE NO ACTION;
  END IF;
END;
$$;

CREATE INDEX IF NOT EXISTS idx_users_city_id ON users (city_id);

CREATE OR REPLACE FUNCTION enforce_city_hierarchy()
RETURNS TRIGGER AS $$
DECLARE
    parent_parent_id BIGINT;
    grandparent_id BIGINT;
BEGIN
    IF NEW.parent_id IS NULL THEN
        RETURN NEW;
    END IF;

    IF NEW.parent_id = NEW.id THEN
        RAISE EXCEPTION 'Une ville ne peut pas être son propre parent.';
    END IF;

    SELECT parent_id INTO parent_parent_id FROM cities WHERE id = NEW.parent_id;

    IF parent_parent_id IS NULL THEN
        RETURN NEW;
    END IF;

    SELECT parent_id INTO grandparent_id FROM cities WHERE id = parent_parent_id;

    IF grandparent_id IS NULL THEN
        RETURN NEW;
    END IF;

    RAISE EXCEPTION 'Les villes ne peuvent avoir que trois niveaux.';
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS cities_hierarchy_guard ON cities;
CREATE TRIGGER cities_hierarchy_guard
BEFORE INSERT OR UPDATE OF parent_id ON cities
FOR EACH ROW
EXECUTE FUNCTION enforce_city_hierarchy();

CREATE TABLE IF NOT EXISTS sizes (
    id BIGSERIAL PRIMARY KEY,
    label VARCHAR(20) NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS category_sizes (
    category_id BIGINT NOT NULL
        REFERENCES categories(id) ON DELETE CASCADE ON UPDATE NO ACTION,
    size_id BIGINT NOT NULL
        REFERENCES sizes(id) ON DELETE CASCADE ON UPDATE NO ACTION,
    display_order INTEGER NOT NULL,
    PRIMARY KEY (category_id, size_id),
    UNIQUE (category_id, display_order)
);

CREATE TABLE IF NOT EXISTS ads (
    id BIGSERIAL PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    category_id BIGINT NOT NULL
        REFERENCES categories(id) ON DELETE CASCADE ON UPDATE NO ACTION,
    size_id BIGINT NOT NULL
        REFERENCES sizes(id) ON DELETE CASCADE ON UPDATE NO ACTION,
    price NUMERIC(12,2) NOT NULL CHECK (price > 0),
    created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_ads_category_id ON ads (category_id);
CREATE INDEX IF NOT EXISTS idx_ads_size_id ON ads (size_id);

-- ----------
-- Listings
-- ----------
CREATE TABLE IF NOT EXISTS listings (
    id BIGSERIAL PRIMARY KEY,
    seller_id BIGINT NOT NULL
        REFERENCES users(id) ON DELETE CASCADE ON UPDATE NO ACTION,
    category_id BIGINT
        REFERENCES categories(id) ON DELETE SET NULL ON UPDATE NO ACTION,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    price NUMERIC(12,2) NOT NULL CHECK (price > 0),
    currency VARCHAR(3) NOT NULL DEFAULT 'DT'
        CHECK (currency ~ '^[A-Z]{2}$'),
    sizes TEXT[] NOT NULL DEFAULT ARRAY[]::text[],
    colors INTEGER[] NOT NULL DEFAULT ARRAY[]::INTEGER[],
    gender VARCHAR(10) CHECK (gender IN ('homme','femme','enfant','unisexe') OR gender IS NULL),
    condition VARCHAR(50),
    city VARCHAR(100),
    city_id BIGINT NOT NULL REFERENCES cities(id) ON DELETE SET NULL ON UPDATE NO ACTION,
    delivery_available BOOLEAN NOT NULL DEFAULT FALSE,
    pickup_on_site BOOLEAN NOT NULL DEFAULT TRUE,
    accept_offers BOOLEAN NOT NULL DEFAULT TRUE,
    status VARCHAR(20) NOT NULL DEFAULT 'active'
        CHECK (status IN ('active','paused','deleted','sold')),
    reference_code VARCHAR(100),
    is_deleted BOOLEAN NOT NULL DEFAULT FALSE,
    deleted_at TIMESTAMP,
    search_vector tsvector GENERATED ALWAYS AS (
        to_tsvector('simple', coalesce(title, '') || ' ' || coalesce(description, ''))
    ) STORED,
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX IF NOT EXISTS listings_reference_code_unique_idx
  ON listings (LOWER(reference_code))
  WHERE reference_code IS NOT NULL AND btrim(reference_code) <> '';

CREATE INDEX IF NOT EXISTS idx_listings_search_vector ON listings USING GIN (search_vector);
CREATE INDEX IF NOT EXISTS idx_listings_city_lower ON listings ((LOWER(city)));
CREATE INDEX IF NOT EXISTS idx_listings_seller_id ON listings (seller_id);
CREATE INDEX IF NOT EXISTS idx_listings_category_id ON listings (category_id);
CREATE INDEX IF NOT EXISTS idx_listings_city_id ON listings (city_id);
CREATE INDEX IF NOT EXISTS idx_listings_sizes_gin ON listings USING GIN (sizes);
CREATE INDEX IF NOT EXISTS idx_listings_colors_gin ON listings USING GIN (colors);

CREATE OR REPLACE FUNCTION set_listing_city_from_seller()
RETURNS TRIGGER AS $$
DECLARE
    seller_city_id BIGINT;
BEGIN
    SELECT city_id INTO seller_city_id
    FROM users
    WHERE id = NEW.seller_id;

    IF seller_city_id IS NULL THEN
        RAISE EXCEPTION 'Seller % must have a city_id before creating or updating listings.', NEW.seller_id;
    END IF;

    NEW.city_id := seller_city_id;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS listings_set_city_id ON listings;
CREATE TRIGGER listings_set_city_id
BEFORE INSERT OR UPDATE ON listings
FOR EACH ROW
EXECUTE FUNCTION set_listing_city_from_seller();

CREATE OR REPLACE FUNCTION sync_listings_city_on_user_update()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.city_id IS NULL THEN
        RAISE EXCEPTION 'User % must have a city_id.', NEW.id;
    END IF;

    UPDATE listings
    SET city_id = NEW.city_id
    WHERE seller_id = NEW.id;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS users_sync_listings_city_id ON users;
CREATE TRIGGER users_sync_listings_city_id
AFTER UPDATE OF city_id ON users
FOR EACH ROW
EXECUTE FUNCTION sync_listings_city_on_user_update();

CREATE TABLE IF NOT EXISTS listing_variants (
    id BIGSERIAL PRIMARY KEY,
    listing_id BIGINT NOT NULL
        REFERENCES listings(id) ON DELETE CASCADE ON UPDATE NO ACTION,
    sku TEXT UNIQUE,
    color TEXT,
    size TEXT,
    color_id BIGINT REFERENCES colors(id) ON DELETE SET NULL ON UPDATE NO ACTION,
    price NUMERIC(12,2) NOT NULL CHECK (price > 0),
    currency VARCHAR(3) NOT NULL DEFAULT 'DT'
        CHECK (currency ~ '^[A-Z]{2}$'),
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP NOT NULL DEFAULT NOW(),
    UNIQUE (listing_id, size, color_id)
);

CREATE INDEX IF NOT EXISTS idx_listing_variants_listing_id ON listing_variants (listing_id);
CREATE INDEX IF NOT EXISTS idx_listing_variants_sku ON listing_variants (sku);
CREATE INDEX IF NOT EXISTS idx_listing_variants_color_id ON listing_variants (color_id);

CREATE TABLE IF NOT EXISTS listing_images (
    id BIGSERIAL PRIMARY KEY,
    listing_id BIGINT NOT NULL
        REFERENCES listings(id) ON DELETE CASCADE ON UPDATE NO ACTION,
    variant_id BIGINT NOT NULL
        REFERENCES listing_variants(id) ON DELETE CASCADE ON UPDATE NO ACTION,
    url TEXT NOT NULL,
    sort_order INTEGER NOT NULL DEFAULT 0
);

CREATE INDEX IF NOT EXISTS idx_listing_images_listing_id ON listing_images (listing_id);
CREATE INDEX IF NOT EXISTS idx_listing_images_variant_id ON listing_images (variant_id);

CREATE TABLE IF NOT EXISTS favorites (
    user_id BIGINT NOT NULL
        REFERENCES users(id) ON DELETE CASCADE ON UPDATE NO ACTION,
    listing_id BIGINT NOT NULL
        REFERENCES listings(id) ON DELETE CASCADE ON UPDATE NO ACTION,
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    PRIMARY KEY (user_id, listing_id)
);

CREATE INDEX IF NOT EXISTS idx_favorites_listing_id ON favorites (listing_id);

CREATE TABLE IF NOT EXISTS favorite_sellers (
    user_id BIGINT NOT NULL
        REFERENCES users(id) ON DELETE CASCADE ON UPDATE NO ACTION,
    seller_id BIGINT NOT NULL
        REFERENCES sellers(id) ON DELETE CASCADE ON UPDATE NO ACTION,
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    PRIMARY KEY (user_id, seller_id)
);

CREATE INDEX IF NOT EXISTS idx_favorite_sellers_seller_id ON favorite_sellers (seller_id);

-- ----------
-- Offers
-- ----------
CREATE TABLE IF NOT EXISTS offers (
  id BIGSERIAL PRIMARY KEY,
  product_id BIGINT NOT NULL
    REFERENCES listings(id) ON DELETE CASCADE ON UPDATE NO ACTION,
  buyer_id BIGINT NOT NULL
    REFERENCES users(id) ON DELETE CASCADE ON UPDATE NO ACTION,
  status TEXT NOT NULL
    CHECK (status IN (
      'OFFER_SUBMITTED',
      'COUNTER_OFFER_SENT',
      'OFFER_ACCEPTED',
      'OFFER_REJECTED',
      'OFFER_EXPIRED',
      'WAITING_FOR_BUYER_CONFIRMATION'
    )),
  last_price NUMERIC(12,2) NOT NULL CHECK (last_price > 0),
  currency VARCHAR(3) NOT NULL DEFAULT 'DT'
    CHECK (currency ~ '^[A-Z]{2}$'),
  color_id BIGINT REFERENCES colors(id) ON DELETE SET NULL ON UPDATE NO ACTION,
  expires_at TIMESTAMP,
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_offers_product_id ON offers (product_id);
CREATE INDEX IF NOT EXISTS idx_offers_buyer_id ON offers (buyer_id);
CREATE INDEX IF NOT EXISTS idx_offers_status ON offers (status);
CREATE INDEX IF NOT EXISTS idx_offers_color_id ON offers (color_id);
CREATE UNIQUE INDEX IF NOT EXISTS offers_active_unique_idx
  ON offers (product_id, buyer_id)
  WHERE status IN (
    'OFFER_SUBMITTED',
    'COUNTER_OFFER_SENT',
    'WAITING_FOR_BUYER_CONFIRMATION'
  );

CREATE TABLE IF NOT EXISTS offer_messages (
  id BIGSERIAL PRIMARY KEY,
  offer_id BIGINT NOT NULL
    REFERENCES offers(id) ON DELETE CASCADE ON UPDATE NO ACTION,
  sender_id BIGINT NOT NULL
    REFERENCES users(id) ON DELETE CASCADE ON UPDATE NO ACTION,
  price NUMERIC(12,2) NOT NULL CHECK (price > 0),
  created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_offer_messages_offer_id ON offer_messages (offer_id);
CREATE INDEX IF NOT EXISTS idx_offer_messages_sender_id ON offer_messages (sender_id);

-- ----------
-- Cart items
-- ----------
CREATE TABLE IF NOT EXISTS cart_items (
  id BIGSERIAL PRIMARY KEY,
  user_id BIGINT NOT NULL
    REFERENCES users(id) ON DELETE CASCADE ON UPDATE NO ACTION,
  variant_id BIGINT NOT NULL
    REFERENCES listing_variants(id) ON DELETE CASCADE ON UPDATE NO ACTION,
  seller_id BIGINT NOT NULL
    REFERENCES users(id) ON DELETE CASCADE ON UPDATE NO ACTION,
  quantity INTEGER NOT NULL DEFAULT 1 CHECK (quantity > 0),
  price NUMERIC(12,2) NOT NULL CHECK (price > 0),
  currency VARCHAR(3) NOT NULL DEFAULT 'DT'
    CHECK (currency ~ '^[A-Z]{2}$'),
  offer_id BIGINT REFERENCES offers(id) ON DELETE SET NULL ON UPDATE NO ACTION,
  color_id BIGINT REFERENCES colors(id) ON DELETE SET NULL ON UPDATE NO ACTION,
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, variant_id)
);

CREATE INDEX IF NOT EXISTS idx_cart_items_user_id ON cart_items (user_id);
CREATE INDEX IF NOT EXISTS idx_cart_items_variant_id ON cart_items (variant_id);
CREATE INDEX IF NOT EXISTS idx_cart_items_seller_id ON cart_items (seller_id);
CREATE INDEX IF NOT EXISTS idx_cart_items_offer_id ON cart_items (offer_id);
CREATE INDEX IF NOT EXISTS idx_cart_items_color_id ON cart_items (color_id);

CREATE OR REPLACE FUNCTION enforce_cart_item_client_role()
RETURNS TRIGGER AS $$
DECLARE
  user_role TEXT;
BEGIN
  SELECT role INTO user_role FROM users WHERE id = NEW.user_id;
  IF user_role IS NULL OR LOWER(user_role) <> 'client' THEN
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

-- ----------
-- Orders (3-level structure)
-- ----------
CREATE TABLE IF NOT EXISTS orders (
    id BIGSERIAL PRIMARY KEY,
    client_user_id BIGINT NOT NULL
        REFERENCES users(id) ON DELETE CASCADE ON UPDATE NO ACTION,
    reference TEXT NOT NULL,
    total_amount NUMERIC(12,2) NOT NULL CHECK (total_amount > 0),
    currency VARCHAR(3) NOT NULL DEFAULT 'DT'
        CHECK (currency ~ '^[A-Z]{2}$'),
    status TEXT NOT NULL DEFAULT 'pending'
      CHECK (LOWER(status) IN (
        'pending',
        'confirmed',
        'shipped',
        'delivred',
        'ready_for_pickup',
        'picked_up',
        'received',
        'returned',
        'completed',
        'cancelled',
        'refused'
      )),
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX IF NOT EXISTS orders_reference_unique_idx
  ON orders (reference);

CREATE INDEX IF NOT EXISTS idx_orders_client_user_id ON orders (client_user_id);
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders (status);

CREATE TABLE IF NOT EXISTS seller_orders (
    id BIGSERIAL PRIMARY KEY,
    order_id BIGINT NOT NULL
        REFERENCES orders(id) ON DELETE CASCADE ON UPDATE NO ACTION,
    seller_user_id BIGINT NOT NULL
        REFERENCES users(id) ON DELETE CASCADE ON UPDATE NO ACTION,
    reference TEXT NOT NULL,
    offer_id BIGINT REFERENCES offers(id) ON DELETE SET NULL ON UPDATE NO ACTION,
    order_type VARCHAR(20) NOT NULL DEFAULT 'STANDARD_ORDER'
        CHECK (order_type IN ('STANDARD_ORDER','OFFER_ORDER')),
    shipping_price NUMERIC(12,2) NOT NULL DEFAULT 0 CHECK (shipping_price >= 0),
    subtotal_products NUMERIC(12,2) NOT NULL CHECK (subtotal_products >= 0),
    total_amount NUMERIC(12,2) NOT NULL CHECK (total_amount > 0),
    currency VARCHAR(3) NOT NULL DEFAULT 'DT'
        CHECK (currency ~ '^[A-Z]{2}$'),
    seller_protection_fee NUMERIC(12,2) NOT NULL DEFAULT 0,
    platform_fee NUMERIC(12,2) NOT NULL DEFAULT 0,
    seller_net_amount NUMERIC(12,2) NOT NULL DEFAULT 0,
    status TEXT NOT NULL DEFAULT 'pending'
      CHECK (LOWER(status) IN (
        'pending',
        'confirmed',
        'shipped',
        'delivred',
        'ready_for_pickup',
        'picked_up',
        'received',
        'returned',
        'completed',
        'cancelled',
        'refused'
      )),
    reception_mode VARCHAR(20) NOT NULL DEFAULT 'retrait'
        CHECK (reception_mode IN ('retrait','livraison')),
    shipping_address TEXT,
    phone TEXT,
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP NOT NULL DEFAULT NOW(),
    CONSTRAINT seller_orders_reference_unique UNIQUE (reference),
    CONSTRAINT seller_orders_order_seller_unique UNIQUE (order_id, seller_user_id),
    CONSTRAINT seller_orders_total_amount_chk
      CHECK (total_amount = subtotal_products + shipping_price),
    CONSTRAINT seller_orders_net_amount_chk
      CHECK (seller_net_amount = subtotal_products - seller_protection_fee - platform_fee)
);

CREATE INDEX IF NOT EXISTS idx_seller_orders_order_id ON seller_orders(order_id);
CREATE INDEX IF NOT EXISTS idx_seller_orders_seller_user_id ON seller_orders(seller_user_id);
CREATE INDEX IF NOT EXISTS idx_seller_orders_status ON seller_orders(status);

CREATE TABLE IF NOT EXISTS order_items (
    id BIGSERIAL PRIMARY KEY,
    seller_order_id BIGINT NOT NULL
        REFERENCES seller_orders(id) ON DELETE CASCADE ON UPDATE NO ACTION,
    variant_id BIGINT NOT NULL
        REFERENCES listing_variants(id) ON DELETE RESTRICT ON UPDATE NO ACTION,
    quantity INTEGER NOT NULL CHECK (quantity > 0),
    unit_price NUMERIC(12,2) NOT NULL CHECK (unit_price > 0),
    total_price NUMERIC(12,2) NOT NULL CHECK (total_price > 0),
    currency VARCHAR(3) NOT NULL DEFAULT 'DT'
        CHECK (currency ~ '^[A-Z]{2}$'),
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    CONSTRAINT order_items_total_price_chk
      CHECK (total_price = unit_price * quantity)
);

CREATE INDEX IF NOT EXISTS idx_order_items_seller_order_id ON order_items(seller_order_id);
CREATE INDEX IF NOT EXISTS idx_order_items_variant_id ON order_items(variant_id);

-- ----------
-- Reviews
-- ----------
CREATE TABLE IF NOT EXISTS reviews (
    id BIGSERIAL PRIMARY KEY,
    seller_order_id BIGINT
        REFERENCES seller_orders(id) ON DELETE SET NULL ON UPDATE NO ACTION,
    order_reference TEXT NOT NULL,
    product_id BIGINT
        REFERENCES listings(id) ON DELETE SET NULL ON UPDATE NO ACTION,
    reviewer_id BIGINT NOT NULL
        REFERENCES users(id) ON DELETE CASCADE ON UPDATE NO ACTION,
    reviewed_user_id BIGINT NOT NULL
        REFERENCES users(id) ON DELETE CASCADE ON UPDATE NO ACTION,
    reviewed_role TEXT NOT NULL CHECK (reviewed_role IN ('CLIENT', 'SELLER')),
    rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
    comment TEXT,
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP NOT NULL DEFAULT NOW(),
    CONSTRAINT reviews_unique_per_order_reviewer UNIQUE (seller_order_id, reviewer_id),
    CONSTRAINT reviews_distinct_users CHECK (reviewer_id <> reviewed_user_id)
);

CREATE INDEX IF NOT EXISTS idx_reviews_seller_order_id ON reviews (seller_order_id);
CREATE INDEX IF NOT EXISTS idx_reviews_reviewer_id ON reviews (reviewer_id);
CREATE INDEX IF NOT EXISTS idx_reviews_reviewed_user_id ON reviews (reviewed_user_id);

-- ----------
-- Platform commissions
-- ----------
CREATE TABLE IF NOT EXISTS platform_fee_config (
  id BIGSERIAL PRIMARY KEY,
  seller_protection_percent NUMERIC(5,2) NOT NULL DEFAULT 1.00,
  platform_fee_percent NUMERIC(5,2) NOT NULL DEFAULT 5.00,
  commissions_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS seller_monthly_commissions (
  seller_user_id BIGINT NOT NULL
    REFERENCES sellers(user_id) ON DELETE RESTRICT ON UPDATE NO ACTION,
  commission_month DATE NOT NULL,
  total_sales NUMERIC(12,2) NOT NULL DEFAULT 0,
  total_orders INTEGER NOT NULL DEFAULT 0,
  seller_protection_total NUMERIC(12,2) NOT NULL DEFAULT 0,
  platform_fee_total NUMERIC(12,2) NOT NULL DEFAULT 0,
  total_commission NUMERIC(12,2) NOT NULL DEFAULT 0,
  is_paid BOOLEAN NOT NULL DEFAULT FALSE,
  paid_at TIMESTAMP NULL,
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  CONSTRAINT seller_monthly_commissions_month_chk
    CHECK (commission_month = date_trunc('month', commission_month)::date),
  CONSTRAINT seller_monthly_commissions_totals_chk
    CHECK (total_commission = seller_protection_total + platform_fee_total),
  CONSTRAINT seller_monthly_commissions_paid_chk
    CHECK ((is_paid = FALSE AND paid_at IS NULL) OR (is_paid = TRUE AND paid_at IS NOT NULL)),
  CONSTRAINT seller_monthly_commissions_total_orders_chk CHECK (total_orders >= 0),
  CONSTRAINT seller_monthly_commissions_total_sales_chk CHECK (total_sales >= 0),
  UNIQUE (seller_user_id, commission_month)
);

CREATE INDEX IF NOT EXISTS idx_seller_monthly_commissions_seller_month
  ON seller_monthly_commissions (seller_user_id, commission_month DESC);
CREATE INDEX IF NOT EXISTS idx_seller_monthly_commissions_month
  ON seller_monthly_commissions (commission_month);
CREATE INDEX IF NOT EXISTS idx_seller_monthly_commissions_paid
  ON seller_monthly_commissions (is_paid);

-- ----------
-- Role enforcement
-- ----------
CREATE OR REPLACE FUNCTION enforce_seller_role()
RETURNS TRIGGER AS $$
DECLARE
  user_role TEXT;
BEGIN
  SELECT role INTO user_role FROM users WHERE id = NEW.user_id;
  IF user_role IS NULL OR LOWER(user_role) <> 'seller' THEN
    RAISE EXCEPTION 'Seller profiles require seller role';
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_sellers_role_guard ON sellers;
CREATE TRIGGER trg_sellers_role_guard
BEFORE INSERT OR UPDATE ON sellers
FOR EACH ROW
EXECUTE FUNCTION enforce_seller_role();

CREATE OR REPLACE FUNCTION enforce_client_role()
RETURNS TRIGGER AS $$
DECLARE
  user_role TEXT;
BEGIN
  SELECT role INTO user_role FROM users WHERE id = NEW.user_id;
  IF user_role IS NULL OR LOWER(user_role) <> 'client' THEN
    RAISE EXCEPTION 'Client profiles require client role';
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_clients_role_guard ON clients;
CREATE TRIGGER trg_clients_role_guard
BEFORE INSERT OR UPDATE ON clients
FOR EACH ROW
EXECUTE FUNCTION enforce_client_role();

-- ----------
-- Updated-at management
-- ----------
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_users_set_updated_at ON users;
CREATE TRIGGER trg_users_set_updated_at
BEFORE UPDATE ON users
FOR EACH ROW
EXECUTE FUNCTION set_updated_at();

DROP TRIGGER IF EXISTS trg_sellers_set_updated_at ON sellers;
CREATE TRIGGER trg_sellers_set_updated_at
BEFORE UPDATE ON sellers
FOR EACH ROW
EXECUTE FUNCTION set_updated_at();

DROP TRIGGER IF EXISTS trg_clients_set_updated_at ON clients;
CREATE TRIGGER trg_clients_set_updated_at
BEFORE UPDATE ON clients
FOR EACH ROW
EXECUTE FUNCTION set_updated_at();

DROP TRIGGER IF EXISTS trg_listings_set_updated_at ON listings;
CREATE TRIGGER trg_listings_set_updated_at
BEFORE UPDATE ON listings
FOR EACH ROW
EXECUTE FUNCTION set_updated_at();

DROP TRIGGER IF EXISTS trg_listing_variants_set_updated_at ON listing_variants;
CREATE TRIGGER trg_listing_variants_set_updated_at
BEFORE UPDATE ON listing_variants
FOR EACH ROW
EXECUTE FUNCTION set_updated_at();

DROP TRIGGER IF EXISTS trg_offers_set_updated_at ON offers;
CREATE TRIGGER trg_offers_set_updated_at
BEFORE UPDATE ON offers
FOR EACH ROW
EXECUTE FUNCTION set_updated_at();

DROP TRIGGER IF EXISTS trg_cart_items_set_updated_at ON cart_items;
CREATE TRIGGER trg_cart_items_set_updated_at
BEFORE UPDATE ON cart_items
FOR EACH ROW
EXECUTE FUNCTION set_updated_at();

DROP TRIGGER IF EXISTS trg_orders_set_updated_at ON orders;
CREATE TRIGGER trg_orders_set_updated_at
BEFORE UPDATE ON orders
FOR EACH ROW
EXECUTE FUNCTION set_updated_at();

DROP TRIGGER IF EXISTS trg_seller_orders_set_updated_at ON seller_orders;
CREATE TRIGGER trg_seller_orders_set_updated_at
BEFORE UPDATE ON seller_orders
FOR EACH ROW
EXECUTE FUNCTION set_updated_at();

DROP TRIGGER IF EXISTS trg_reviews_set_updated_at ON reviews;
CREATE TRIGGER trg_reviews_set_updated_at
BEFORE UPDATE ON reviews
FOR EACH ROW
EXECUTE FUNCTION set_updated_at();

-- ----------
-- Commission calculations
-- ----------
CREATE OR REPLACE FUNCTION compute_order_fees() RETURNS TRIGGER AS $$
DECLARE
  config_seller_protection_percent NUMERIC(5,2);
  config_platform_fee_percent NUMERIC(5,2);
  config_commissions_enabled BOOLEAN;
  seller_total_revenue NUMERIC(12,2);
  subtotal NUMERIC(12,2);
BEGIN
  subtotal := ROUND(COALESCE(NEW.subtotal_products, 0), 2);

  SELECT seller_protection_percent,
         platform_fee_percent,
         commissions_enabled
  INTO config_seller_protection_percent,
       config_platform_fee_percent,
       config_commissions_enabled
  FROM platform_fee_config
  WHERE id = 1;

  IF config_seller_protection_percent IS NULL THEN
    config_seller_protection_percent := 1.00;
    config_platform_fee_percent := 5.00;
    config_commissions_enabled := TRUE;
  END IF;

  SELECT total_revenue
  INTO seller_total_revenue
  FROM sellers
  WHERE user_id = NEW.seller_user_id;

  seller_total_revenue := COALESCE(seller_total_revenue, 0);

  IF NOT config_commissions_enabled OR seller_total_revenue < 1000 THEN
    NEW.seller_protection_fee := 0;
    NEW.platform_fee := 0;
    NEW.seller_net_amount := subtotal;
  ELSE
    NEW.seller_protection_fee := ROUND(
      subtotal * config_seller_protection_percent / 100,
      2
    );
    NEW.platform_fee := ROUND(subtotal * config_platform_fee_percent / 100, 2);
    NEW.seller_net_amount := ROUND(
      subtotal - NEW.seller_protection_fee - NEW.platform_fee,
      2
    );
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION update_seller_total_revenue() RETURNS TRIGGER AS $$
BEGIN
  IF NEW.status = 'completed' AND (OLD.status IS DISTINCT FROM NEW.status) THEN
    UPDATE sellers
    SET total_revenue = total_revenue + ROUND(COALESCE(NEW.subtotal_products, 0), 2)
    WHERE user_id = NEW.seller_user_id;
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_compute_order_fees ON seller_orders;
CREATE TRIGGER trg_compute_order_fees
BEFORE INSERT OR UPDATE OF subtotal_products ON seller_orders
FOR EACH ROW
EXECUTE FUNCTION compute_order_fees();

DROP TRIGGER IF EXISTS trg_update_seller_total_revenue ON seller_orders;
CREATE TRIGGER trg_update_seller_total_revenue
AFTER UPDATE OF status ON seller_orders
FOR EACH ROW
EXECUTE FUNCTION update_seller_total_revenue();

CREATE OR REPLACE FUNCTION prevent_commission_mutation() RETURNS TRIGGER AS $$
BEGIN
  IF NEW.seller_user_id IS DISTINCT FROM OLD.seller_user_id
    OR NEW.commission_month IS DISTINCT FROM OLD.commission_month
    OR NEW.total_sales IS DISTINCT FROM OLD.total_sales
    OR NEW.total_orders IS DISTINCT FROM OLD.total_orders
    OR NEW.seller_protection_total IS DISTINCT FROM OLD.seller_protection_total
    OR NEW.platform_fee_total IS DISTINCT FROM OLD.platform_fee_total
    OR NEW.total_commission IS DISTINCT FROM OLD.total_commission
    OR NEW.created_at IS DISTINCT FROM OLD.created_at
  THEN
    RAISE EXCEPTION 'Commission records are immutable';
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_prevent_commission_mutation ON seller_monthly_commissions;
CREATE TRIGGER trg_prevent_commission_mutation
BEFORE UPDATE ON seller_monthly_commissions
FOR EACH ROW
EXECUTE FUNCTION prevent_commission_mutation();

CREATE OR REPLACE FUNCTION generate_seller_monthly_commissions(
  target_month DATE DEFAULT date_trunc('month', NOW())::date
) RETURNS INTEGER AS $$
DECLARE
  inserted_count INTEGER := 0;
BEGIN
  IF target_month IS NULL THEN
    target_month := date_trunc('month', NOW())::date;
  END IF;

  INSERT INTO seller_monthly_commissions (
    seller_user_id,
    commission_month,
    total_sales,
    total_orders,
    seller_protection_total,
    platform_fee_total,
    total_commission
  )
  SELECT
    so.seller_user_id,
    date_trunc('month', so.created_at)::date AS commission_month,
    COALESCE(SUM(so.subtotal_products), 0)::NUMERIC(12,2) AS total_sales,
    COUNT(*)::INT AS total_orders,
    COALESCE(SUM(so.seller_protection_fee), 0)::NUMERIC(12,2) AS seller_protection_total,
    COALESCE(SUM(so.platform_fee), 0)::NUMERIC(12,2) AS platform_fee_total,
    COALESCE(SUM(so.seller_protection_fee + so.platform_fee), 0)::NUMERIC(12,2) AS total_commission
  FROM seller_orders so
  WHERE so.status = 'completed'
    AND date_trunc('month', so.created_at)::date = target_month
  GROUP BY so.seller_user_id, date_trunc('month', so.created_at)::date
  ON CONFLICT (seller_user_id, commission_month) DO NOTHING;

  GET DIAGNOSTICS inserted_count = ROW_COUNT;
  RETURN inserted_count;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION refresh_seller_monthly_commission_row(
  target_seller_id BIGINT,
  target_month DATE
) RETURNS VOID AS $$
BEGIN
  IF target_seller_id IS NULL OR target_month IS NULL THEN
    RETURN;
  END IF;

  DELETE FROM seller_monthly_commissions
  WHERE seller_user_id = target_seller_id
    AND commission_month = target_month;

  INSERT INTO seller_monthly_commissions (
    seller_user_id,
    commission_month,
    total_sales,
    total_orders,
    seller_protection_total,
    platform_fee_total,
    total_commission
  )
  SELECT
    so.seller_user_id,
    date_trunc('month', so.created_at)::date AS commission_month,
    COALESCE(SUM(so.subtotal_products), 0)::NUMERIC(12,2) AS total_sales,
    COUNT(*)::INT AS total_orders,
    COALESCE(SUM(so.seller_protection_fee), 0)::NUMERIC(12,2) AS seller_protection_total,
    COALESCE(SUM(so.platform_fee), 0)::NUMERIC(12,2) AS platform_fee_total,
    COALESCE(SUM(so.seller_protection_fee + so.platform_fee), 0)::NUMERIC(12,2) AS total_commission
  FROM seller_orders so
  WHERE so.status = 'completed'
    AND so.seller_user_id = target_seller_id
    AND date_trunc('month', so.created_at)::date = target_month
  GROUP BY so.seller_user_id, date_trunc('month', so.created_at)::date;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION trigger_refresh_seller_monthly_commissions() RETURNS TRIGGER AS $$
DECLARE
  target_month DATE;
BEGIN
  IF TG_OP = 'INSERT' THEN
    IF NEW.status = 'completed' THEN
      target_month := date_trunc('month', NEW.created_at)::date;
      PERFORM refresh_seller_monthly_commission_row(NEW.seller_user_id, target_month);
    END IF;

    RETURN NEW;
  END IF;

  IF TG_OP = 'UPDATE' THEN
    IF NEW.status IS DISTINCT FROM OLD.status
      AND (NEW.status = 'completed' OR OLD.status = 'completed') THEN
      target_month := date_trunc('month', NEW.created_at)::date;
      PERFORM refresh_seller_monthly_commission_row(NEW.seller_user_id, target_month);
    END IF;

    RETURN NEW;
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_refresh_seller_monthly_commissions ON seller_orders;
CREATE TRIGGER trg_refresh_seller_monthly_commissions
AFTER INSERT OR UPDATE OF status ON seller_orders
FOR EACH ROW
EXECUTE FUNCTION trigger_refresh_seller_monthly_commissions();

COMMIT;
