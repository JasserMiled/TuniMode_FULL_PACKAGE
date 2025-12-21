BEGIN;

-- Enforce unique shop names for sellers (case-insensitive, ignoring empty strings)
CREATE UNIQUE INDEX IF NOT EXISTS sellers_shop_name_unique_idx
  ON sellers (LOWER(shop_name))
  WHERE shop_name IS NOT NULL AND btrim(shop_name) <> '';

-- Enforce unique profile names for clients (case-insensitive, ignoring empty strings)
CREATE UNIQUE INDEX IF NOT EXISTS clients_profile_name_unique_idx
  ON clients (LOWER(profile_name))
  WHERE profile_name IS NOT NULL AND btrim(profile_name) <> '';

COMMIT;
