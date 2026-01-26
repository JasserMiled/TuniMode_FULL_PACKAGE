ALTER TABLE category_sizes
ADD COLUMN IF NOT EXISTS display_order INTEGER;

WITH ranked_sizes AS (
    SELECT
        category_id,
        size_id,
        ROW_NUMBER() OVER (PARTITION BY category_id ORDER BY size_id) AS display_order
    FROM category_sizes
)
UPDATE category_sizes cs
SET display_order = ranked_sizes.display_order
FROM ranked_sizes
WHERE cs.category_id = ranked_sizes.category_id
  AND cs.size_id = ranked_sizes.size_id
  AND cs.display_order IS NULL;

ALTER TABLE category_sizes
ALTER COLUMN display_order SET NOT NULL;

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1
        FROM pg_constraint
        WHERE conname = 'category_sizes_category_id_size_id_key'
    ) THEN
        ALTER TABLE category_sizes
        ADD CONSTRAINT category_sizes_category_id_size_id_key UNIQUE (category_id, size_id);
    END IF;

    IF NOT EXISTS (
        SELECT 1
        FROM pg_constraint
        WHERE conname = 'category_sizes_category_id_display_order_key'
    ) THEN
        ALTER TABLE category_sizes
        ADD CONSTRAINT category_sizes_category_id_display_order_key UNIQUE (category_id, display_order);
    END IF;
END $$;

-- Example: women shoes ordered 36 to 46
INSERT INTO category_sizes (category_id, size_id, display_order)
SELECT
    c.id,
    s.id,
    ROW_NUMBER() OVER (ORDER BY s.label::INTEGER)
FROM categories c
JOIN sizes s ON s.label::INTEGER BETWEEN 36 AND 46
WHERE c.slug = 'femme-chaussures'
ON CONFLICT (category_id, size_id) DO NOTHING;

-- Example: kids shoes ordered 16 to 40
INSERT INTO category_sizes (category_id, size_id, display_order)
SELECT
    c.id,
    s.id,
    ROW_NUMBER() OVER (ORDER BY s.label::INTEGER)
FROM categories c
JOIN sizes s ON s.label::INTEGER BETWEEN 16 AND 40
WHERE c.slug = 'enfant-chaussures'
ON CONFLICT (category_id, size_id) DO NOTHING;

-- Example: clothing sizes ordered XS to XXL
WITH ordered_sizes AS (
    SELECT *
    FROM (VALUES
        ('XS', 1),
        ('S', 2),
        ('M', 3),
        ('L', 4),
        ('XL', 5),
        ('XXL', 6)
    ) AS t(label, display_order)
)
INSERT INTO category_sizes (category_id, size_id, display_order)
SELECT
    c.id,
    s.id,
    os.display_order
FROM categories c
JOIN ordered_sizes os ON TRUE
JOIN sizes s ON s.label = os.label
WHERE c.slug = 'vetements-femme'
ON CONFLICT (category_id, size_id) DO NOTHING;
