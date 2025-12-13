-- Création explicite de la table des avis utilisés par les routes /api/reviews
CREATE TABLE IF NOT EXISTS reviews (
    id SERIAL PRIMARY KEY,
    order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    product_id INTEGER NOT NULL REFERENCES listings(id) ON DELETE CASCADE,
    reviewer_id INTEGER NOT NULL,
    client_id INTEGER REFERENCES clients(id) ON DELETE CASCADE,
    seller_id INTEGER REFERENCES sellers(id) ON DELETE CASCADE,
    rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
    comment TEXT,
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP NOT NULL DEFAULT NOW(),
    CONSTRAINT reviews_unique_per_order_reviewer UNIQUE (order_id, reviewer_id),
    CONSTRAINT reviews_single_target_chk CHECK (
        (client_id IS NOT NULL AND seller_id IS NULL) OR
        (client_id IS NULL AND seller_id IS NOT NULL)
    ),
    CONSTRAINT reviews_distinct_users CHECK (reviewer_id <> COALESCE(client_id, seller_id))
);

CREATE INDEX IF NOT EXISTS idx_reviews_seller_id ON reviews (seller_id);
CREATE INDEX IF NOT EXISTS idx_reviews_client_id ON reviews (client_id);
