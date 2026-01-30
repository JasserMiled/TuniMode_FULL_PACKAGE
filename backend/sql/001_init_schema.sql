-- ==========================================
-- 001_init_schema.sql (PostgreSQL)
-- Clean init schema + legacy columns needed by current backend
-- ==========================================

BEGIN;

-- Recommended extension (case-insensitive email)
CREATE EXTENSION IF NOT EXISTS citext;

-- =====================
-- USERS
-- =====================
CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    email CITEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,

    first_name VARCHAR(100),
    last_name  VARCHAR(100),
    phone      VARCHAR(30),
    role VARCHAR(20) NOT NULL CHECK (role IN ('seller','client')),

    avatar_url TEXT,
    address    TEXT,

    -- Legacy fields expected by current backend
    rating NUMERIC(3,2),
    reviews_count INTEGER NOT NULL DEFAULT 0,

    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

-- =====================
-- SELLERS / CLIENTS
-- =====================
CREATE TABLE IF NOT EXISTS sellers (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,

    shop_name VARCHAR(255),
    is_verified BOOLEAN NOT NULL DEFAULT FALSE,
    description TEXT,
    payment_in_person BOOLEAN NOT NULL DEFAULT TRUE,
    payment_online BOOLEAN NOT NULL DEFAULT FALSE,
    commission_paid BOOLEAN NOT NULL DEFAULT FALSE,

    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX IF NOT EXISTS sellers_shop_name_unique_idx
  ON sellers (LOWER(shop_name))
  WHERE shop_name IS NOT NULL AND btrim(shop_name) <> '';

CREATE TABLE IF NOT EXISTS clients (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,

    profile_name VARCHAR(255),
    date_of_birth DATE,

    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX IF NOT EXISTS clients_profile_name_unique_idx
  ON clients (LOWER(profile_name))
  WHERE profile_name IS NOT NULL AND btrim(profile_name) <> '';

-- =====================
-- CATEGORIES
-- =====================
CREATE TABLE IF NOT EXISTS categories (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    slug VARCHAR(255) NOT NULL UNIQUE,
    parent_id INTEGER REFERENCES categories(id) ON DELETE SET NULL
);

-- =====================
-- REFERENCE TABLES
-- =====================
CREATE TABLE IF NOT EXISTS colors (
    id SERIAL PRIMARY KEY,
    name VARCHAR(50) NOT NULL UNIQUE,
    hex_code VARCHAR(7)
);

CREATE TABLE IF NOT EXISTS cities (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    slug VARCHAR(255) NOT NULL,
    parent_id INTEGER REFERENCES cities(id) ON DELETE SET NULL
);

CREATE INDEX IF NOT EXISTS idx_cities_parent_id ON cities (parent_id);
CREATE INDEX IF NOT EXISTS idx_cities_name ON cities (name);
CREATE INDEX IF NOT EXISTS idx_cities_slug ON cities (slug);
CREATE INDEX IF NOT EXISTS idx_cities_name_lower ON cities ((LOWER(name)));
CREATE UNIQUE INDEX IF NOT EXISTS cities_parent_name_unique
    ON cities (parent_id, LOWER(name))
    WHERE parent_id IS NOT NULL;

CREATE OR REPLACE FUNCTION enforce_city_hierarchy()
RETURNS TRIGGER AS $$
DECLARE
    parent_parent_id INTEGER;
    grandparent_id INTEGER;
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

CREATE TABLE IF NOT EXISTS sizes (
    id SERIAL PRIMARY KEY,
    label VARCHAR(20) NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS category_sizes (
    category_id INTEGER NOT NULL REFERENCES categories(id) ON DELETE CASCADE,
    size_id INTEGER NOT NULL REFERENCES sizes(id) ON DELETE CASCADE,
    display_order INTEGER NOT NULL,
    PRIMARY KEY (category_id, size_id),
    UNIQUE (category_id, display_order)
);

-- =====================
-- LISTINGS
-- =====================
CREATE TABLE IF NOT EXISTS listings (
    id SERIAL PRIMARY KEY,

    seller_id INTEGER NOT NULL REFERENCES sellers(id) ON DELETE CASCADE,
    category_id INTEGER REFERENCES categories(id) ON DELETE SET NULL,

    title VARCHAR(255) NOT NULL,
    description TEXT,
    price NUMERIC(10,2) NOT NULL,

    -- Legacy columns expected by backend routes
    sizes  TEXT[] NOT NULL DEFAULT ARRAY[]::text[],
    colors TEXT[] NOT NULL DEFAULT ARRAY[]::text[],

    gender VARCHAR(10) CHECK (gender IN ('homme','femme','enfant','unisexe') OR gender IS NULL),
    condition VARCHAR(50),
    city VARCHAR(100),
    delivery_available BOOLEAN NOT NULL DEFAULT FALSE,
    pickup_on_site BOOLEAN NOT NULL DEFAULT TRUE,

    status VARCHAR(20) NOT NULL DEFAULT 'active'
        CHECK (status IN ('active','paused','deleted')),

    reference_code VARCHAR(100),

    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS listing_images (
    id SERIAL PRIMARY KEY,
    listing_id INTEGER NOT NULL REFERENCES listings(id) ON DELETE CASCADE,
    url TEXT NOT NULL,
    sort_order INTEGER NOT NULL DEFAULT 0
);

-- =====================
-- FAVORITES
-- =====================
CREATE TABLE IF NOT EXISTS favorites (
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    listing_id INTEGER NOT NULL REFERENCES listings(id) ON DELETE CASCADE,
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    PRIMARY KEY (user_id, listing_id)
);

CREATE TABLE IF NOT EXISTS favorite_sellers (
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    seller_id INTEGER NOT NULL REFERENCES sellers(id) ON DELETE CASCADE,
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    PRIMARY KEY (user_id, seller_id)
);

-- =====================
-- ORDERS (historical-safe)
-- =====================
CREATE TABLE IF NOT EXISTS orders (
    id SERIAL PRIMARY KEY,

    buyer_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    seller_id INTEGER NOT NULL REFERENCES sellers(id) ON DELETE CASCADE,

    -- listing can be deleted without breaking orders
    listing_id INTEGER REFERENCES listings(id) ON DELETE SET NULL,

    -- snapshot for display
    listing_title TEXT NOT NULL,
    listing_reference_code TEXT,

    quantity INTEGER NOT NULL DEFAULT 1,
    total_amount NUMERIC(10,2) NOT NULL,
    default_total_amount NUMERIC(10,2) NOT NULL,
    proposed_total_amount NUMERIC(10,2),
    order_type VARCHAR(20) NOT NULL DEFAULT 'STANDARD_ORDER'
        CHECK (order_type IN ('STANDARD_ORDER','OFFER_ORDER')),

    reception_mode VARCHAR(50) NOT NULL DEFAULT 'retrait'
        CHECK (reception_mode IN ('retrait','livraison')),

    shipping_address TEXT,
    phone VARCHAR(30),
    color TEXT,
    size TEXT,
    buyer_note TEXT,

    reference TEXT UNIQUE,

    status VARCHAR(20) NOT NULL DEFAULT 'pending'
        CHECK (
            status IN (
                'pending','confirmed','shipped','delivred',
                'ready_for_pickup','picked_up','received',
                'Returned','completed','cancelled'
            )
        ),

    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

-- =====================
-- REVIEWS (resilient + single target)
-- =====================
CREATE TABLE IF NOT EXISTS reviews (
    id SERIAL PRIMARY KEY,

    order_id INTEGER REFERENCES orders(id) ON DELETE SET NULL,
    product_id INTEGER REFERENCES listings(id) ON DELETE SET NULL,

    reviewer_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,

    -- explicit target (exactly one of the two)
    client_id INTEGER REFERENCES clients(id) ON DELETE CASCADE,
    seller_id INTEGER REFERENCES sellers(id) ON DELETE CASCADE,

    rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
    comment TEXT,

    -- stable snapshot for display even if order removed
    order_reference TEXT NOT NULL,

    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP NOT NULL DEFAULT NOW(),

    CONSTRAINT reviews_unique_per_order_reviewer UNIQUE (order_id, reviewer_id),
    CONSTRAINT reviews_single_target_chk CHECK (
        (client_id IS NOT NULL AND seller_id IS NULL)
        OR
        (client_id IS NULL AND seller_id IS NOT NULL)
    )
);

CREATE INDEX IF NOT EXISTS idx_reviews_seller_id ON reviews (seller_id);
CREATE INDEX IF NOT EXISTS idx_reviews_client_id ON reviews (client_id);

COMMIT;
