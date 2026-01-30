-- Table des villes utilisée pour le filtrage et la création d'annonces
CREATE TABLE IF NOT EXISTS cities (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    slug VARCHAR(255) NOT NULL,
    parent_id BIGINT REFERENCES cities(id) ON DELETE SET NULL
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

INSERT INTO cities (name, slug, parent_id)
SELECT 'Autres', 'autres', NULL
WHERE NOT EXISTS (
    SELECT 1 FROM cities WHERE slug = 'autres' AND parent_id IS NULL
);

INSERT INTO cities (name, slug, parent_id)
SELECT DISTINCT
    btrim(city),
    lower(regexp_replace(btrim(city), '[^a-z0-9]+', '-', 'g')),
    (SELECT id FROM cities WHERE slug = 'autres')
FROM listings
WHERE city IS NOT NULL AND btrim(city) <> ''
ON CONFLICT (parent_id, lower(name)) DO NOTHING;
