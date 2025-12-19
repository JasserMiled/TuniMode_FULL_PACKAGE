-- Optimize listing search with full-text search and indexing
BEGIN;

-- Combine title and description into a stored search vector for full-text search
ALTER TABLE listings
  ADD COLUMN IF NOT EXISTS search_vector tsvector
    GENERATED ALWAYS AS (
      to_tsvector('simple', coalesce(title, '') || ' ' || coalesce(description, ''))
    ) STORED;

-- Accelerate full-text search on title and description
CREATE INDEX IF NOT EXISTS idx_listings_search_vector ON listings USING GIN (search_vector);

-- Improve city filtering performance (case-insensitive lookups)
CREATE INDEX IF NOT EXISTS idx_listings_city_lower ON listings ((LOWER(city)));

COMMIT;
