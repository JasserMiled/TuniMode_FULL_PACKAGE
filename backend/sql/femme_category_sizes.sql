BEGIN;

------------------------------------------------------------
-- 1️⃣ RÈGLES MÉTIER DES TAILLES
------------------------------------------------------------

WITH size_rules AS (
  SELECT * FROM (VALUES
    -- vêtements
    ('vetements', 'TAILLE_UNIQUE', 0),
    ('vetements', 'SANS_TAILLE',   1),
    ('vetements', 'XS',            2),
    ('vetements', 'S',             3),
    ('vetements', 'M',             4),
    ('vetements', 'L',             5),
    ('vetements', 'XL',            6),
    ('vetements', 'XXL',           7),
    ('vetements', 'XXXL',          8),

    -- pantalons / jeans
    ('pantalons', '34', 34),
    ('pantalons', '36', 36),
    ('pantalons', '38', 38),
    ('pantalons', '40', 40),
    ('pantalons', '42', 42),
    ('pantalons', '44', 44),
    ('pantalons', '46', 46),

    -- lingerie
    ('lingerie', '85A', 1),
    ('lingerie', '85B', 2),
    ('lingerie', '90B', 3),
    ('lingerie', '90C', 4),
    ('lingerie', '95C', 5),
    ('lingerie', '100D',6),

    -- chaussures
    ('chaussures', '35', 35),
    ('chaussures', '36', 36),
    ('chaussures', '37', 37),
    ('chaussures', '38', 38),
    ('chaussures', '39', 39),
    ('chaussures', '40', 40),
    ('chaussures', '41', 41),
    ('chaussures', '42', 42),

    -- beauté
    ('beaute', 'TAILLE_UNIQUE', 0),
    ('beaute', 'SANS_TAILLE',   1)
  ) AS t(group_key, size_label, ord)
),

------------------------------------------------------------
-- 2️⃣ CATÉGORIES FEMMES → GROUPE DE TAILLES
------------------------------------------------------------

category_groups AS (
  SELECT id AS category_id, 'vetements' AS group_key
  FROM categories WHERE slug LIKE 'femmes-vetements%'

  UNION ALL
  SELECT id, 'pantalons'
  FROM categories WHERE slug LIKE 'femmes-vetements-pantalons-et-shorts%'

  UNION ALL
  SELECT id, 'lingerie'
  FROM categories WHERE slug LIKE 'femmes-vetements-lingerie%'

  UNION ALL
  SELECT id, 'chaussures'
  FROM categories WHERE slug LIKE 'femmes-chaussures%'

  UNION ALL
  SELECT id, 'beaute'
  FROM categories WHERE slug LIKE 'femmes-soins-et-beaute%'
)

------------------------------------------------------------
-- 3️⃣ INSERT UNIQUE & SAFE
------------------------------------------------------------

INSERT INTO category_sizes (category_id, size_id, display_order)
SELECT
  cg.category_id,
  s.id,
  ROW_NUMBER() OVER (
    PARTITION BY cg.category_id
    ORDER BY sr.ord
  ) AS display_order
FROM category_groups cg
JOIN size_rules sr ON sr.group_key = cg.group_key
JOIN sizes s ON s.label = sr.size_label
ON CONFLICT (category_id, size_id) DO NOTHING;

------------------------------------------------------------
-- 4️⃣ VALIDATION
------------------------------------------------------------

DO $$
BEGIN
  IF EXISTS (
    SELECT 1
    FROM category_sizes
    GROUP BY category_id, display_order
    HAVING COUNT(*) > 1
  ) THEN
    RAISE EXCEPTION 'Doublons détectés dans display_order';
  END IF;
END;
$$;

COMMIT;
