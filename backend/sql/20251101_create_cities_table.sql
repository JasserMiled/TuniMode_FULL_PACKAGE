-- Table des villes utilisée pour le filtrage et la création d'annonces
CREATE TABLE IF NOT EXISTS cities (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE
);

CREATE INDEX IF NOT EXISTS idx_cities_name_lower ON cities ((LOWER(name)));

INSERT INTO cities (name)
SELECT DISTINCT btrim(city)
FROM listings
WHERE city IS NOT NULL AND btrim(city) <> ''
ON CONFLICT (name) DO NOTHING;
