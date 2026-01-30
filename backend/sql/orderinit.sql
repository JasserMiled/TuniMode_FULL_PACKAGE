BEGIN;

--------------------------------------------------
-- 1️⃣ ORDERS : colonne + données existantes
--------------------------------------------------

ALTER TABLE orders
  ADD COLUMN IF NOT EXISTS reference TEXT;

ALTER TABLE orders
  DROP CONSTRAINT IF EXISTS orders_reference_unique;

-- Génération des références pour les commandes existantes
UPDATE orders
SET reference = CONCAT(
  'TN-ORD-',
  TO_CHAR(COALESCE(created_at, NOW()), 'DDMMYYYY'),
  '-',
  LPAD(id::TEXT, 6, '0')
)
WHERE reference IS NULL;

ALTER TABLE orders
  ALTER COLUMN reference SET NOT NULL;

ALTER TABLE orders
  ADD CONSTRAINT orders_reference_unique UNIQUE (reference);

--------------------------------------------------
-- 2️⃣ FONCTION + TRIGGER (FIX PRINCIPAL)
--    → pour les nouvelles commandes
--------------------------------------------------

-- Fonction de génération de référence
CREATE OR REPLACE FUNCTION generate_order_reference()
RETURNS TEXT AS $$
DECLARE
  next_id BIGINT;
BEGIN
  -- ⚠️ Séquence de la PK orders.id
  next_id := nextval('orders_id_seq');

  RETURN
    'TN-ORD-' ||
    TO_CHAR(NOW(), 'DDMMYYYY') ||
    '-' ||
    LPAD(next_id::TEXT, 6, '0');
END;
$$ LANGUAGE plpgsql;

-- Trigger BEFORE INSERT
CREATE OR REPLACE FUNCTION orders_set_reference()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.reference IS NULL THEN
    NEW.reference := generate_order_reference();
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_orders_set_reference ON orders;

CREATE TRIGGER trg_orders_set_reference
BEFORE INSERT ON orders
FOR EACH ROW
EXECUTE FUNCTION orders_set_reference();

--------------------------------------------------
-- 3️⃣ SELLER_ORDERS : colonne + données existantes
--------------------------------------------------

ALTER TABLE seller_orders
  ADD COLUMN IF NOT EXISTS reference TEXT;

ALTER TABLE seller_orders
  DROP CONSTRAINT IF EXISTS seller_orders_reference_unique;

ALTER TABLE seller_orders
  DROP CONSTRAINT IF EXISTS seller_orders_order_seller_unique;

WITH ordered AS (
  SELECT
    so.id,
    CONCAT(
      o.reference,
      '-S',
      LPAD(
        ROW_NUMBER() OVER (
          PARTITION BY so.order_id
          ORDER BY so.created_at, so.id
        )::TEXT,
        2,
        '0'
      )
    ) AS reference_value
  FROM seller_orders so
  JOIN orders o ON o.id = so.order_id
)
UPDATE seller_orders so
SET reference = ordered.reference_value
FROM ordered
WHERE so.id = ordered.id
  AND so.reference IS NULL;

ALTER TABLE seller_orders
  ALTER COLUMN reference SET NOT NULL;

ALTER TABLE seller_orders
  ADD CONSTRAINT seller_orders_reference_unique UNIQUE (reference);

ALTER TABLE seller_orders
  ADD CONSTRAINT seller_orders_order_seller_unique
  UNIQUE (order_id, seller_user_id);

COMMIT;
