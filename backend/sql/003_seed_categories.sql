INSERT INTO categories (name, slug, parent_id)
VALUES ('Femmes','femmes',NULL)
ON CONFLICT DO NOTHING;

INSERT INTO categories (name, slug, parent_id)
VALUES (
    'Vêtements',
    'femmes-vetements',
    (SELECT id FROM categories WHERE slug='femmes')
)
ON CONFLICT DO NOTHING;
