BEGIN;

-- 1) Create the unified users table if it does not exist yet
CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    first_name VARCHAR(100),
    last_name VARCHAR(100),
    phone VARCHAR(30),
    role VARCHAR(20) NOT NULL CHECK (role IN ('seller', 'client')),
    avatar_url TEXT,
    address TEXT,
    city_id BIGINT,
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Ensure audit columns exist
ALTER TABLE users
  ADD COLUMN IF NOT EXISTS created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP NOT NULL DEFAULT NOW(),
  ADD COLUMN IF NOT EXISTS city_id BIGINT;

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'cities')
     AND NOT EXISTS (
       SELECT 1
       FROM information_schema.table_constraints
       WHERE table_name = 'users'
         AND constraint_name = 'users_city_id_fkey'
     ) THEN
    ALTER TABLE users
      ADD CONSTRAINT users_city_id_fkey
      FOREIGN KEY (city_id) REFERENCES cities(id) ON DELETE SET NULL;
  END IF;
END$$;

-- 2) Prepare sellers table for the new architecture
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.tables WHERE table_name = 'sellers'
  ) THEN
    CREATE TABLE sellers (
      id SERIAL PRIMARY KEY,
      user_id INTEGER UNIQUE REFERENCES users(id) ON DELETE CASCADE,
      shop_name VARCHAR(255),
      is_verified BOOLEAN NOT NULL DEFAULT FALSE,
      description TEXT,
      created_at TIMESTAMP NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMP NOT NULL DEFAULT NOW()
    );
  END IF;
END$$;

ALTER TABLE sellers
  ADD COLUMN IF NOT EXISTS user_id INTEGER,
  ADD COLUMN IF NOT EXISTS shop_name VARCHAR(255),
  ADD COLUMN IF NOT EXISTS is_verified BOOLEAN NOT NULL DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS description TEXT,
  ADD COLUMN IF NOT EXISTS created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP NOT NULL DEFAULT NOW();

-- Preserve existing store_name values if present
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'sellers' AND column_name = 'store_name')
     AND NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'sellers' AND column_name = 'shop_name') THEN
    ALTER TABLE sellers RENAME COLUMN store_name TO shop_name;
  END IF;
END$$;

-- Backfill users from existing seller rows
WITH inserted AS (
  INSERT INTO users (email, password_hash, first_name, phone, role, avatar_url, address, created_at, updated_at)
  SELECT DISTINCT ON (LOWER(email))
    LOWER(email),
    password_hash,
    name,
    phone,
    'seller',
    avatar_url,
    address,
    COALESCE(created_at, NOW()),
    COALESCE(updated_at, NOW())
  FROM sellers
  WHERE email IS NOT NULL
    AND NOT EXISTS (SELECT 1 FROM users u WHERE u.email = LOWER(sellers.email))
  RETURNING id, email
)
UPDATE sellers s
SET user_id = u.id
FROM users u
WHERE LOWER(s.email) = u.email
  AND s.user_id IS NULL;

ALTER TABLE sellers
  ALTER COLUMN user_id SET NOT NULL,
  ADD CONSTRAINT sellers_user_id_unique UNIQUE (user_id),
  ADD CONSTRAINT sellers_user_fk FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE;

-- Drop columns duplicated in sellers
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'sellers' AND column_name = 'name') THEN
    ALTER TABLE sellers DROP COLUMN name;
  END IF;
  IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'sellers' AND column_name = 'email') THEN
    ALTER TABLE sellers DROP COLUMN email;
  END IF;
  IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'sellers' AND column_name = 'password_hash') THEN
    ALTER TABLE sellers DROP COLUMN password_hash;
  END IF;
  IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'sellers' AND column_name = 'phone') THEN
    ALTER TABLE sellers DROP COLUMN phone;
  END IF;
  IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'sellers' AND column_name = 'address') THEN
    ALTER TABLE sellers DROP COLUMN address;
  END IF;
  IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'sellers' AND column_name = 'avatar_url') THEN
    ALTER TABLE sellers DROP COLUMN avatar_url;
  END IF;
  IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'sellers' AND column_name = 'business_id') THEN
    ALTER TABLE sellers DROP COLUMN business_id;
  END IF;
END$$;

-- 3) Prepare clients table for the new architecture
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.tables WHERE table_name = 'clients'
  ) THEN
    CREATE TABLE clients (
      id SERIAL PRIMARY KEY,
      user_id INTEGER UNIQUE REFERENCES users(id) ON DELETE CASCADE,
      profile_name VARCHAR(255),
      created_at TIMESTAMP NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMP NOT NULL DEFAULT NOW()
    );
  END IF;
END$$;

ALTER TABLE clients
  ADD COLUMN IF NOT EXISTS user_id INTEGER,
  ADD COLUMN IF NOT EXISTS profile_name VARCHAR(255),
  ADD COLUMN IF NOT EXISTS created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP NOT NULL DEFAULT NOW();

-- Backfill users from existing client rows
WITH inserted AS (
  INSERT INTO users (email, password_hash, first_name, phone, role, avatar_url, address, created_at, updated_at)
  SELECT DISTINCT ON (LOWER(email))
    LOWER(email),
    password_hash,
    COALESCE(profile_name, name),
    phone,
    'client',
    avatar_url,
    address,
    COALESCE(created_at, NOW()),
    COALESCE(updated_at, NOW())
  FROM clients
  WHERE email IS NOT NULL
    AND NOT EXISTS (SELECT 1 FROM users u WHERE u.email = LOWER(clients.email))
  RETURNING id, email
)
UPDATE clients c
SET user_id = u.id
FROM users u
WHERE LOWER(c.email) = u.email
  AND c.user_id IS NULL;

ALTER TABLE clients
  ALTER COLUMN user_id SET NOT NULL,
  ADD CONSTRAINT clients_user_id_unique UNIQUE (user_id),
  ADD CONSTRAINT clients_user_fk FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE;

-- Drop columns duplicated in clients
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'clients' AND column_name = 'name') THEN
    ALTER TABLE clients DROP COLUMN name;
  END IF;
  IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'clients' AND column_name = 'email') THEN
    ALTER TABLE clients DROP COLUMN email;
  END IF;
  IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'clients' AND column_name = 'password_hash') THEN
    ALTER TABLE clients DROP COLUMN password_hash;
  END IF;
  IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'clients' AND column_name = 'phone') THEN
    ALTER TABLE clients DROP COLUMN phone;
  END IF;
  IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'clients' AND column_name = 'address') THEN
    ALTER TABLE clients DROP COLUMN address;
  END IF;
  IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'clients' AND column_name = 'avatar_url') THEN
    ALTER TABLE clients DROP COLUMN avatar_url;
  END IF;
  IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'clients' AND column_name = 'date_of_birth') THEN
    ALTER TABLE clients DROP COLUMN date_of_birth;
  END IF;
END$$;

COMMIT;
