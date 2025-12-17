-- Generate and persist a formatted reference for every order
BEGIN;

ALTER TABLE orders
  ADD COLUMN IF NOT EXISTS reference TEXT;

WITH formatted AS (
  SELECT
    o.id,
    CONCAT(
      'TN-',
      o.seller_id,
      '-',
      o.buyer_id,
      '-',
      COALESCE(m.abbrev, 'UNK'),
      TO_CHAR(o.order_date, 'DDYY'),
      '-',
      o.id
    ) AS reference_value
  FROM (
    SELECT
      id,
      seller_id,
      buyer_id,
      COALESCE(created_at, NOW()) AS order_date
    FROM orders
    WHERE reference IS NULL
  ) o
  LEFT JOIN (
    VALUES
      (1, 'JAN'),
      (2, 'FEB'),
      (3, 'MAR'),
      (4, 'APR'),
      (5, 'MAY'),
      (6, 'JUN'),
      (7, 'JUL'),
      (8, 'AUG'),
      (9, 'SEP'),
      (10, 'OCT'),
      (11, 'NOV'),
      (12, 'DEC')
  ) AS m(month_num, abbrev)
    ON m.month_num = EXTRACT(MONTH FROM o.order_date)::INT
)
UPDATE orders o
SET reference = f.reference_value
FROM formatted f
WHERE o.id = f.id;

ALTER TABLE orders
  ADD CONSTRAINT orders_reference_unique UNIQUE (reference);

COMMIT;
