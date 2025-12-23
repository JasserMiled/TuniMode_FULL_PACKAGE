-- Seed category hierarchy (parents before children) (PostgreSQL 15+)

-- Top-level
INSERT INTO categories (name, slug, parent_id) VALUES
  ('Femmes', 'femmes', NULL),
  ('Hommes', 'hommes', NULL),
  ('Enfants', 'enfants', NULL)
ON CONFLICT (slug) DO NOTHING;

-- Femmes children
INSERT INTO categories (name, slug, parent_id) VALUES
  ('Vêtements', 'femmes-vetements', (SELECT id FROM categories WHERE slug = 'femmes')),
  ('Chaussures', 'femmes-chaussures', (SELECT id FROM categories WHERE slug = 'femmes')),
  ('Accessoires', 'femmes-accessoires', (SELECT id FROM categories WHERE slug = 'femmes'))
ON CONFLICT (slug) DO NOTHING;

INSERT INTO categories (name, slug, parent_id) VALUES
  ('Robes', 'femmes-vetements-robes', (SELECT id FROM categories WHERE slug = 'femmes-vetements')),
  ('Tops', 'femmes-vetements-tops', (SELECT id FROM categories WHERE slug = 'femmes-vetements')),
  ('Pantalons', 'femmes-vetements-pantalons', (SELECT id FROM categories WHERE slug = 'femmes-vetements')),
  ('Vestes & Manteaux', 'femmes-vetements-vestes-manteaux', (SELECT id FROM categories WHERE slug = 'femmes-vetements'))
ON CONFLICT (slug) DO NOTHING;

-- Hommes children
INSERT INTO categories (name, slug, parent_id) VALUES
  ('Vêtements', 'hommes-vetements', (SELECT id FROM categories WHERE slug = 'hommes')),
  ('Chaussures', 'hommes-chaussures', (SELECT id FROM categories WHERE slug = 'hommes')),
  ('Accessoires', 'hommes-accessoires', (SELECT id FROM categories WHERE slug = 'hommes'))
ON CONFLICT (slug) DO NOTHING;

INSERT INTO categories (name, slug, parent_id) VALUES
  ('T-shirts', 'hommes-vetements-tshirts', (SELECT id FROM categories WHERE slug = 'hommes-vetements')),
  ('Pantalons', 'hommes-vetements-pantalons', (SELECT id FROM categories WHERE slug = 'hommes-vetements')),
  ('Vestes & Manteaux', 'hommes-vetements-vestes-manteaux', (SELECT id FROM categories WHERE slug = 'hommes-vetements')),
  ('Costumes', 'hommes-vetements-costumes', (SELECT id FROM categories WHERE slug = 'hommes-vetements'))
ON CONFLICT (slug) DO NOTHING;

-- Enfants children
INSERT INTO categories (name, slug, parent_id) VALUES
  ('Filles', 'enfants-filles', (SELECT id FROM categories WHERE slug = 'enfants')),
  ('Garçons', 'enfants-garcons', (SELECT id FROM categories WHERE slug = 'enfants')),
  ('Bébés', 'enfants-bebes', (SELECT id FROM categories WHERE slug = 'enfants'))
ON CONFLICT (slug) DO NOTHING;

INSERT INTO categories (name, slug, parent_id) VALUES
  ('Vêtements', 'enfants-filles-vetements', (SELECT id FROM categories WHERE slug = 'enfants-filles')),
  ('Chaussures', 'enfants-filles-chaussures', (SELECT id FROM categories WHERE slug = 'enfants-filles')),
  ('Vêtements', 'enfants-garcons-vetements', (SELECT id FROM categories WHERE slug = 'enfants-garcons')),
  ('Chaussures', 'enfants-garcons-chaussures', (SELECT id FROM categories WHERE slug = 'enfants-garcons')),
  ('Vêtements', 'enfants-bebes-vetements', (SELECT id FROM categories WHERE slug = 'enfants-bebes'))
ON CONFLICT (slug) DO NOTHING;
