-- =============================================================
-- 001_init_schema_v2.sql
-- Fresh, normalized baseline schema (PostgreSQL 15+)
-- =============================================================

BEGIN;

-- ----------
-- Cleanup
-- ----------
DROP TRIGGER IF EXISTS trg_offers_min_price ON offers;
DROP TRIGGER IF EXISTS trg_orders_min_price ON orders;
DROP FUNCTION IF EXISTS enforce_offer_min_price();
DROP FUNCTION IF EXISTS enforce_order_min_price();

DROP TABLE IF EXISTS order_status_history CASCADE;
DROP TABLE IF EXISTS orders CASCADE;
DROP TABLE IF EXISTS offers CASCADE;
DROP TABLE IF EXISTS listing_images CASCADE;
DROP TABLE IF EXISTS favorites CASCADE;
DROP TABLE IF EXISTS favorite_sellers CASCADE;
DROP TABLE IF EXISTS category_sizes CASCADE;
DROP TABLE IF EXISTS sizes CASCADE;
DROP TABLE IF EXISTS colors CASCADE;
DROP TABLE IF EXISTS listings CASCADE;
DROP TABLE IF EXISTS categories CASCADE;
DROP TABLE IF EXISTS vendor_cards CASCADE;
DROP TABLE IF EXISTS vendors CASCADE;
DROP TABLE IF EXISTS pages CASCADE;
DROP TABLE IF EXISTS project_configs CASCADE;
DROP TABLE IF EXISTS clients CASCADE;
DROP TABLE IF EXISTS sellers CASCADE;
DROP TABLE IF EXISTS users CASCADE;
DROP TABLE IF EXISTS order_statuses CASCADE;
DROP TABLE IF EXISTS offer_statuses CASCADE;

-- ----------
-- Extensions
-- ----------
CREATE EXTENSION IF NOT EXISTS citext;

-- ----------
-- Lookup tables
-- ----------
CREATE TABLE offer_statuses (
    code TEXT PRIMARY KEY,
    description TEXT NOT NULL,
    is_terminal BOOLEAN NOT NULL DEFAULT FALSE
);

CREATE TABLE order_statuses (
    code TEXT PRIMARY KEY,
    description TEXT NOT NULL,
    is_terminal BOOLEAN NOT NULL DEFAULT FALSE
);

-- ----------
-- Core identities
-- ----------
CREATE TABLE users (
    id BIGSERIAL PRIMARY KEY,
    email CITEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    first_name VARCHAR(100),
    last_name VARCHAR(100),
    phone VARCHAR(30),
    role VARCHAR(20) NOT NULL CHECK (role IN ('seller','client','admin')),
    avatar_url TEXT,
    address TEXT,
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE sellers (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
    shop_name VARCHAR(255),
    is_verified BOOLEAN NOT NULL DEFAULT FALSE,
    description TEXT,
    delivery_available BOOLEAN,
    pickup_on_site BOOLEAN,
    payment_in_person BOOLEAN NOT NULL DEFAULT TRUE,
    payment_online BOOLEAN NOT NULL DEFAULT FALSE,
    commission_paid BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX sellers_shop_name_unique_idx
  ON sellers (LOWER(shop_name))
  WHERE shop_name IS NOT NULL AND btrim(shop_name) <> '';

CREATE TABLE clients (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
    profile_name VARCHAR(255),
    date_of_birth DATE,
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

-- ----------
-- Reference / configuration
-- ----------
CREATE TABLE vendors (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL UNIQUE,
    contact_email CITEXT,
    support_phone VARCHAR(30),
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE vendor_cards (
    id BIGSERIAL PRIMARY KEY,
    vendor_id BIGINT NOT NULL REFERENCES vendors(id) ON DELETE CASCADE,
    card_code VARCHAR(64) NOT NULL UNIQUE,
    display_name VARCHAR(255) NOT NULL,
    perks TEXT,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE pages (
    id BIGSERIAL PRIMARY KEY,
    slug VARCHAR(150) NOT NULL UNIQUE,
    title VARCHAR(255) NOT NULL,
    body TEXT NOT NULL,
    is_published BOOLEAN NOT NULL DEFAULT FALSE,
    updated_at TIMESTAMP NOT NULL DEFAULT NOW(),
    created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE project_configs (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL,
    description TEXT,
    updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

-- ----------
-- Catalog
-- ----------
CREATE TABLE categories (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    slug VARCHAR(255) NOT NULL UNIQUE,
    parent_id BIGINT REFERENCES categories(id) ON DELETE SET NULL
);

CREATE TABLE colors (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(50) NOT NULL UNIQUE,
    hex_code VARCHAR(7)
);

CREATE TABLE cities (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    slug VARCHAR(255) NOT NULL,
    parent_id BIGINT REFERENCES cities(id) ON DELETE SET NULL
);

CREATE INDEX idx_cities_parent_id ON cities (parent_id);
CREATE INDEX idx_cities_name ON cities (name);
CREATE INDEX idx_cities_slug ON cities (slug);
CREATE INDEX idx_cities_name_lower ON cities ((LOWER(name)));
CREATE UNIQUE INDEX cities_parent_name_unique
    ON cities (parent_id, LOWER(name))
    WHERE parent_id IS NOT NULL;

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

CREATE TRIGGER cities_hierarchy_guard
BEFORE INSERT OR UPDATE OF parent_id ON cities
FOR EACH ROW
EXECUTE FUNCTION enforce_city_hierarchy();

CREATE TABLE sizes (
    id BIGSERIAL PRIMARY KEY,
    label VARCHAR(20) NOT NULL UNIQUE
);

CREATE TABLE category_sizes (
    category_id BIGINT NOT NULL REFERENCES categories(id) ON DELETE CASCADE,
    size_id BIGINT NOT NULL REFERENCES sizes(id) ON DELETE CASCADE,
    display_order INTEGER NOT NULL,
    PRIMARY KEY (category_id, size_id),
    UNIQUE (category_id, display_order)
);

CREATE TABLE listings (
    id BIGSERIAL PRIMARY KEY,
    seller_id BIGINT NOT NULL REFERENCES sellers(id) ON DELETE CASCADE,
    category_id BIGINT REFERENCES categories(id) ON DELETE SET NULL,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    price NUMERIC(12,2) NOT NULL CHECK (price > 0),
    minimum_price NUMERIC(12,2) NOT NULL DEFAULT 0,
    gender VARCHAR(10) CHECK (gender IN ('homme','femme','enfant','unisexe') OR gender IS NULL),
    condition VARCHAR(50),
    city VARCHAR(100),
    delivery_available BOOLEAN NOT NULL DEFAULT FALSE,
    pickup_on_site BOOLEAN NOT NULL DEFAULT TRUE,
    accept_offers BOOLEAN NOT NULL DEFAULT TRUE,
    status VARCHAR(20) NOT NULL DEFAULT 'active'
        CHECK (status IN ('active','paused','deleted')),
    reference_code VARCHAR(100),
    search_vector tsvector GENERATED ALWAYS AS (
        to_tsvector('simple', coalesce(title, '') || ' ' || coalesce(description, ''))
    ) STORED,
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP NOT NULL DEFAULT NOW(),
    CONSTRAINT listings_min_price_chk CHECK (minimum_price > 0 AND minimum_price <= price)
);

CREATE UNIQUE INDEX listings_reference_code_unique_idx
  ON listings (LOWER(reference_code))
  WHERE reference_code IS NOT NULL AND btrim(reference_code) <> '';

CREATE INDEX idx_listings_search_vector ON listings USING GIN (search_vector);
CREATE INDEX idx_listings_city_lower ON listings ((LOWER(city)));
CREATE INDEX idx_listings_seller_id ON listings (seller_id);

CREATE TABLE listing_images (
    id BIGSERIAL PRIMARY KEY,
    listing_id BIGINT NOT NULL REFERENCES listings(id) ON DELETE CASCADE,
    url TEXT NOT NULL,
    sort_order INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE favorites (
    user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    listing_id BIGINT NOT NULL REFERENCES listings(id) ON DELETE CASCADE,
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    PRIMARY KEY (user_id, listing_id)
);

CREATE TABLE favorite_sellers (
    user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    seller_id BIGINT NOT NULL REFERENCES sellers(id) ON DELETE CASCADE,
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    PRIMARY KEY (user_id, seller_id)
);

-- ----------
-- Offers
-- ----------
CREATE TABLE offers (
    id BIGSERIAL PRIMARY KEY,
    listing_id BIGINT NOT NULL REFERENCES listings(id) ON DELETE CASCADE,
    buyer_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    quantity INTEGER NOT NULL DEFAULT 1 CHECK (quantity > 0),
    listing_snapshot_price NUMERIC(12,2) NOT NULL,
    minimum_unit_price NUMERIC(12,2) NOT NULL,
    offered_total_amount NUMERIC(12,2) NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending' REFERENCES offer_statuses(code),
    buyer_note TEXT,
    seller_note TEXT,
    expires_at TIMESTAMP,
    responded_at TIMESTAMP,
    accepted_at TIMESTAMP,
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP NOT NULL DEFAULT NOW(),
    CONSTRAINT offers_snapshot_chk CHECK (listing_snapshot_price > 0 AND minimum_unit_price > 0),
    CONSTRAINT offers_minimum_total_chk CHECK (offered_total_amount > 0)
);

CREATE INDEX idx_offers_listing_id ON offers (listing_id);
CREATE INDEX idx_offers_buyer_id ON offers (buyer_id);
CREATE INDEX idx_offers_status ON offers (status);

-- ----------
-- Orders
-- ----------
CREATE TABLE orders (
    id BIGSERIAL PRIMARY KEY,
    buyer_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    seller_id BIGINT NOT NULL REFERENCES sellers(id) ON DELETE CASCADE,
    listing_id BIGINT REFERENCES listings(id) ON DELETE SET NULL,
    offer_id BIGINT REFERENCES offers(id) ON DELETE SET NULL,
    listing_title TEXT NOT NULL,
    listing_reference_code TEXT,
    quantity INTEGER NOT NULL DEFAULT 1 CHECK (quantity > 0),
    listing_unit_price NUMERIC(12,2) NOT NULL,
    minimum_unit_price NUMERIC(12,2) NOT NULL,
    default_total_amount NUMERIC(12,2) NOT NULL,
    proposed_total_amount NUMERIC(12,2),
    total_amount NUMERIC(12,2) NOT NULL,
    order_type VARCHAR(20) NOT NULL DEFAULT 'STANDARD_ORDER'
        CHECK (order_type IN ('STANDARD_ORDER','OFFER_ORDER')),
    reception_mode VARCHAR(20) NOT NULL DEFAULT 'retrait'
        CHECK (reception_mode IN ('retrait','livraison')),
    shipping_address TEXT,
    phone VARCHAR(30),
    color TEXT,
    size TEXT,
    buyer_note TEXT,
    reference TEXT UNIQUE,
    status TEXT NOT NULL DEFAULT 'pending' REFERENCES order_statuses(code),
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP NOT NULL DEFAULT NOW(),
    CONSTRAINT orders_unit_price_chk CHECK (listing_unit_price > 0 AND minimum_unit_price > 0),
    CONSTRAINT orders_totals_chk CHECK (
        total_amount > 0 AND
        default_total_amount > 0
    )
);

CREATE TABLE order_status_history (
    id BIGSERIAL PRIMARY KEY,
    order_id BIGINT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    from_status TEXT REFERENCES order_statuses(code),
    to_status TEXT NOT NULL REFERENCES order_statuses(code),
    changed_by BIGINT REFERENCES users(id) ON DELETE SET NULL,
    note TEXT,
    changed_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_orders_buyer_id ON orders (buyer_id);
CREATE INDEX idx_orders_seller_id ON orders (seller_id);
CREATE INDEX idx_orders_listing_id ON orders (listing_id);
CREATE INDEX idx_orders_status ON orders (status);
CREATE INDEX idx_order_history_order_id ON order_status_history (order_id);

-- ----------
-- Constraints & triggers enforcing pricing guards
-- ----------
CREATE OR REPLACE FUNCTION enforce_offer_min_price()
RETURNS TRIGGER AS $$
DECLARE
    v_minimum NUMERIC(12,2);
    v_price NUMERIC(12,2);
    v_required NUMERIC(12,2);
BEGIN
    SELECT minimum_price, price INTO v_minimum, v_price
    FROM listings
    WHERE id = NEW.listing_id
    FOR UPDATE;

    IF v_minimum IS NULL OR v_price IS NULL THEN
        RAISE EXCEPTION 'Listing % not found for offer', NEW.listing_id;
    END IF;

    IF NEW.minimum_unit_price IS NULL THEN
        NEW.minimum_unit_price := v_minimum;
    END IF;

    IF NEW.listing_snapshot_price IS NULL THEN
        NEW.listing_snapshot_price := v_price;
    END IF;

    IF NEW.minimum_unit_price < v_minimum THEN
        NEW.minimum_unit_price := v_minimum;
    END IF;

    v_required := NEW.minimum_unit_price * NEW.quantity;

    IF NEW.offered_total_amount < v_required THEN
        RAISE EXCEPTION 'Offered total (%%) is below minimum allowed (%%)', NEW.offered_total_amount, v_required;
    END IF;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_offers_min_price
BEFORE INSERT OR UPDATE ON offers
FOR EACH ROW
EXECUTE PROCEDURE enforce_offer_min_price();

CREATE OR REPLACE FUNCTION enforce_order_min_price()
RETURNS TRIGGER AS $$
DECLARE
    v_listing_min NUMERIC(12,2);
    v_listing_price NUMERIC(12,2);
    v_offer_total NUMERIC(12,2);
    v_offer_min NUMERIC(12,2);
    v_required NUMERIC(12,2);
BEGIN
    IF NEW.listing_id IS NOT NULL THEN
        SELECT minimum_price, price INTO v_listing_min, v_listing_price
        FROM listings
        WHERE id = NEW.listing_id
        FOR UPDATE;

        IF v_listing_min IS NULL OR v_listing_price IS NULL THEN
            RAISE EXCEPTION 'Listing % not found for order', NEW.listing_id;
        END IF;

        IF NEW.minimum_unit_price IS NULL OR NEW.minimum_unit_price < v_listing_min THEN
            NEW.minimum_unit_price := v_listing_min;
        END IF;

        IF NEW.listing_unit_price IS NULL THEN
            NEW.listing_unit_price := v_listing_price;
        END IF;
    END IF;

    IF NEW.minimum_unit_price IS NULL OR NEW.minimum_unit_price <= 0 THEN
        RAISE EXCEPTION 'Minimum unit price must be set for order';
    END IF;

    IF NEW.listing_unit_price IS NULL OR NEW.listing_unit_price <= 0 THEN
        RAISE EXCEPTION 'Listing unit price must be set for order';
    END IF;

    IF NEW.default_total_amount IS NULL THEN
        NEW.default_total_amount := NEW.listing_unit_price * NEW.quantity;
    END IF;

    IF NEW.total_amount IS NULL THEN
        NEW.total_amount := COALESCE(NEW.proposed_total_amount, NEW.default_total_amount);
    END IF;

    v_required := NEW.minimum_unit_price * NEW.quantity;

    IF NEW.total_amount < v_required THEN
        RAISE EXCEPTION 'Order total (%%) is below minimum allowed (%%)', NEW.total_amount, v_required;
    END IF;

    IF NEW.default_total_amount < v_required THEN
        RAISE EXCEPTION 'Default total (%%) is below minimum allowed (%%)', NEW.default_total_amount, v_required;
    END IF;

    IF NEW.proposed_total_amount IS NOT NULL AND NEW.proposed_total_amount < v_required THEN
        RAISE EXCEPTION 'Proposed total (%%) is below minimum allowed (%%)', NEW.proposed_total_amount, v_required;
    END IF;

    IF NEW.offer_id IS NOT NULL THEN
        SELECT offered_total_amount, minimum_unit_price INTO v_offer_total, v_offer_min
        FROM offers
        WHERE id = NEW.offer_id
        FOR UPDATE;

        IF v_offer_total IS NULL THEN
            RAISE EXCEPTION 'Offer % not found for order', NEW.offer_id;
        END IF;

        IF NEW.order_type <> 'OFFER_ORDER' THEN
            RAISE EXCEPTION 'Order with offer_id must have order_type = OFFER_ORDER';
        END IF;

        IF NEW.total_amount < v_offer_total THEN
            RAISE EXCEPTION 'Order total (%%) cannot be below accepted offer (%%)', NEW.total_amount, v_offer_total;
        END IF;

        IF NEW.minimum_unit_price < v_offer_min THEN
            NEW.minimum_unit_price := v_offer_min;
        END IF;
    END IF;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_orders_min_price
BEFORE INSERT OR UPDATE ON orders
FOR EACH ROW
EXECUTE PROCEDURE enforce_order_min_price();

COMMIT;
