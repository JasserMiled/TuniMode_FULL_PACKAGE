-- =====================================================
-- Racine
-- =====================================================
INSERT INTO categories (name, slug, parent_id)
VALUES ('Hommes', 'hommes', NULL)
ON CONFLICT DO NOTHING;

-- =====================================================
-- Niveau 1
-- =====================================================
INSERT INTO categories (name, slug, parent_id)
VALUES
('Vêtements', 'hommes-vetements', (SELECT id FROM categories WHERE slug='hommes')),
('Chaussures', 'hommes-chaussures', (SELECT id FROM categories WHERE slug='hommes')),
('Accessoires', 'hommes-accessoires', (SELECT id FROM categories WHERE slug='hommes')),
('Soins', 'hommes-soins', (SELECT id FROM categories WHERE slug='hommes'))
ON CONFLICT DO NOTHING;

-- =====================================================
-- VÊTEMENTS
-- =====================================================

-- Sous-vêtements et chaussettes
INSERT INTO categories (name, slug, parent_id)
VALUES
('Sous-vêtements et chaussettes', 'hommes-sous-vetements-chaussettes',
 (SELECT id FROM categories WHERE slug='hommes-vetements'))
ON CONFLICT DO NOTHING;

INSERT INTO categories (name, slug, parent_id)
VALUES
('Sous-vêtements', 'hommes-sous-vetements',
 (SELECT id FROM categories WHERE slug='hommes-sous-vetements-chaussettes')),
('Chaussettes', 'hommes-chaussettes',
 (SELECT id FROM categories WHERE slug='hommes-sous-vetements-chaussettes')),
('Peignoirs', 'hommes-peignoirs',
 (SELECT id FROM categories WHERE slug='hommes-sous-vetements-chaussettes'))
ON CONFLICT DO NOTHING;

-- Manteaux
INSERT INTO categories (name, slug, parent_id)
VALUES
('Manteaux', 'hommes-manteaux',
 (SELECT id FROM categories WHERE slug='hommes-vetements'))
ON CONFLICT DO NOTHING;

INSERT INTO categories (name, slug, parent_id)
VALUES
('Duffle-coats', 'hommes-duffle-coats', (SELECT id FROM categories WHERE slug='hommes-manteaux')),
('Pardessus et manteaux longs', 'hommes-pardessus-manteaux-longs', (SELECT id FROM categories WHERE slug='hommes-manteaux')),
('Parkas', 'hommes-parkas', (SELECT id FROM categories WHERE slug='hommes-manteaux')),
('Cabans', 'hommes-cabans', (SELECT id FROM categories WHERE slug='hommes-manteaux')),
('Imperméables et trenchs', 'hommes-impermeables-trenchs', (SELECT id FROM categories WHERE slug='hommes-manteaux'))
ON CONFLICT DO NOTHING;

-- Hauts et t-shirts
INSERT INTO categories (name, slug, parent_id)
VALUES
('Hauts et t-shirts', 'hommes-hauts-tshirts',
 (SELECT id FROM categories WHERE slug='hommes-vetements'))
ON CONFLICT DO NOTHING;

-- Chemises
INSERT INTO categories (name, slug, parent_id)
VALUES
('Chemises', 'hommes-chemises',
 (SELECT id FROM categories WHERE slug='hommes-hauts-tshirts'))
ON CONFLICT DO NOTHING;

INSERT INTO categories (name, slug, parent_id)
VALUES
('Chemises unies', 'hommes-chemises-unies', (SELECT id FROM categories WHERE slug='hommes-chemises')),
('Chemises à carreaux', 'hommes-chemises-carreaux', (SELECT id FROM categories WHERE slug='hommes-chemises')),
('Chemises en jean', 'hommes-chemises-jean', (SELECT id FROM categories WHERE slug='hommes-chemises'))
ON CONFLICT DO NOTHING;

-- T-shirts
INSERT INTO categories (name, slug, parent_id)
VALUES
('T-shirts', 'hommes-tshirts',
 (SELECT id FROM categories WHERE slug='hommes-hauts-tshirts'))
ON CONFLICT DO NOTHING;

INSERT INTO categories (name, slug, parent_id)
VALUES
('T-shirts unis', 'hommes-tshirts-unis', (SELECT id FROM categories WHERE slug='hommes-tshirts')),
('T-shirts imprimés', 'hommes-tshirts-imprimes', (SELECT id FROM categories WHERE slug='hommes-tshirts')),
('T-shirts à rayures', 'hommes-tshirts-rayures', (SELECT id FROM categories WHERE slug='hommes-tshirts')),
('T-shirts manches longues', 'hommes-tshirts-manches-longues', (SELECT id FROM categories WHERE slug='hommes-tshirts')),
('T-shirts sans manches', 'hommes-tshirts-sans-manches', (SELECT id FROM categories WHERE slug='hommes-tshirts'))
ON CONFLICT DO NOTHING;

-- Polos
INSERT INTO categories (name, slug, parent_id)
VALUES
('Polos', 'hommes-polos',
 (SELECT id FROM categories WHERE slug='hommes-hauts-tshirts'))
ON CONFLICT DO NOTHING;

-- Costumes et blazers
INSERT INTO categories (name, slug, parent_id)
VALUES
('Costumes et blazers', 'hommes-costumes-blazers',
 (SELECT id FROM categories WHERE slug='hommes-vetements'))
ON CONFLICT DO NOTHING;

INSERT INTO categories (name, slug, parent_id)
VALUES
('Costumes', 'hommes-costumes', (SELECT id FROM categories WHERE slug='hommes-costumes-blazers')),
('Blazers', 'hommes-blazers', (SELECT id FROM categories WHERE slug='hommes-costumes-blazers')),
('Pantalons de costume', 'hommes-pantalons-costume', (SELECT id FROM categories WHERE slug='hommes-costumes-blazers')),
('Gilets', 'hommes-gilets', (SELECT id FROM categories WHERE slug='hommes-costumes-blazers')),
('Costumes de mariage', 'hommes-costumes-mariage', (SELECT id FROM categories WHERE slug='hommes-costumes-blazers'))
ON CONFLICT DO NOTHING;

-- Sweats et pulls
INSERT INTO categories (name, slug, parent_id)
VALUES
('Sweats et pulls', 'hommes-sweats-pulls',
 (SELECT id FROM categories WHERE slug='hommes-vetements'))
ON CONFLICT DO NOTHING;

INSERT INTO categories (name, slug, parent_id)
VALUES
('Sweats', 'hommes-sweats', (SELECT id FROM categories WHERE slug='hommes-sweats-pulls')),
('Sweats à capuche', 'hommes-sweats-capuche', (SELECT id FROM categories WHERE slug='hommes-sweats-pulls')),
('Sweats zippés', 'hommes-sweats-zippes', (SELECT id FROM categories WHERE slug='hommes-sweats-pulls')),
('Pulls', 'hommes-pulls', (SELECT id FROM categories WHERE slug='hommes-sweats-pulls')),
('Cardigans', 'hommes-cardigans', (SELECT id FROM categories WHERE slug='hommes-sweats-pulls')),
('Pulls d’hiver', 'hommes-pulls-hiver', (SELECT id FROM categories WHERE slug='hommes-sweats-pulls'))
ON CONFLICT DO NOTHING;

-- Pantalons
INSERT INTO categories (name, slug, parent_id)
VALUES
('Pantalons', 'hommes-pantalons',
 (SELECT id FROM categories WHERE slug='hommes-vetements'))
ON CONFLICT DO NOTHING;

INSERT INTO categories (name, slug, parent_id)
VALUES
('Chinos', 'hommes-chinos', (SELECT id FROM categories WHERE slug='hommes-pantalons')),
('Pantalons cargo', 'hommes-pantalons-cargo', (SELECT id FROM categories WHERE slug='hommes-pantalons')),
('Pantalons habillés', 'hommes-pantalons-habilles', (SELECT id FROM categories WHERE slug='hommes-pantalons')),
('Pantalons jogging', 'hommes-pantalons-jogging', (SELECT id FROM categories WHERE slug='hommes-pantalons')),
('Pantalons thermiques', 'hommes-pantalons-thermiques', (SELECT id FROM categories WHERE slug='hommes-pantalons'))
ON CONFLICT DO NOTHING;

-- Jeans
INSERT INTO categories (name, slug, parent_id)
VALUES
('Jeans', 'hommes-jeans',
 (SELECT id FROM categories WHERE slug='hommes-vetements'))
ON CONFLICT DO NOTHING;

INSERT INTO categories (name, slug, parent_id)
VALUES
('Skinny', 'hommes-jeans-skinny', (SELECT id FROM categories WHERE slug='hommes-jeans')),
('Slim', 'hommes-jeans-slim', (SELECT id FROM categories WHERE slug='hommes-jeans')),
('Droit', 'hommes-jeans-droit', (SELECT id FROM categories WHERE slug='hommes-jeans')),
('Bootcut', 'hommes-jeans-bootcut', (SELECT id FROM categories WHERE slug='hommes-jeans')),
('Relaxed / Baggy', 'hommes-jeans-baggy', (SELECT id FROM categories WHERE slug='hommes-jeans'))
ON CONFLICT DO NOTHING;

-- Shorts
INSERT INTO categories (name, slug, parent_id)
VALUES
('Shorts', 'hommes-shorts',
 (SELECT id FROM categories WHERE slug='hommes-vetements'))
ON CONFLICT DO NOTHING;

INSERT INTO categories (name, slug, parent_id)
VALUES
('Shorts chino', 'hommes-shorts-chino', (SELECT id FROM categories WHERE slug='hommes-shorts')),
('Shorts cargo', 'hommes-shorts-cargo', (SELECT id FROM categories WHERE slug='hommes-shorts')),
('Shorts en jean', 'hommes-shorts-jean', (SELECT id FROM categories WHERE slug='hommes-shorts'))
ON CONFLICT DO NOTHING;

-- Survêtements et sport
INSERT INTO categories (name, slug, parent_id)
VALUES
('Survêtements et sport', 'hommes-survetements-sport',
 (SELECT id FROM categories WHERE slug='hommes-vetements'))
ON CONFLICT DO NOTHING;

INSERT INTO categories (name, slug, parent_id)
VALUES
('Survêtements', 'hommes-survetements', (SELECT id FROM categories WHERE slug='hommes-survetements-sport')),
('T-shirts de sport', 'hommes-tshirts-sport', (SELECT id FROM categories WHERE slug='hommes-survetements-sport')),
('Shorts de sport', 'hommes-shorts-sport', (SELECT id FROM categories WHERE slug='hommes-survetements-sport')),
('Pantalons de sport', 'hommes-pantalons-sport', (SELECT id FROM categories WHERE slug='hommes-survetements-sport')),
('Vestes et sweats de sport', 'hommes-vestes-sweats-sport', (SELECT id FROM categories WHERE slug='hommes-survetements-sport'))
ON CONFLICT DO NOTHING;

-- Maillots de bain
INSERT INTO categories (name, slug, parent_id)
VALUES
('Maillots de bain', 'hommes-maillots-bain',
 (SELECT id FROM categories WHERE slug='hommes-vetements'))
ON CONFLICT DO NOTHING;

-- Kamis
INSERT INTO categories (name, slug, parent_id)
VALUES
('Kamis', 'hommes-kamis',
 (SELECT id FROM categories WHERE slug='hommes-vetements'))
ON CONFLICT DO NOTHING;

-- =====================================================
-- CHAUSSURES
-- =====================================================
INSERT INTO categories (name, slug, parent_id)
VALUES
('Baskets', 'hommes-baskets', (SELECT id FROM categories WHERE slug='hommes-chaussures')),
('Mocassins et chaussures bateau', 'hommes-mocassins-bateau', (SELECT id FROM categories WHERE slug='hommes-chaussures')),
('Bottes', 'hommes-bottes', (SELECT id FROM categories WHERE slug='hommes-chaussures')),
('Sandales', 'hommes-sandales', (SELECT id FROM categories WHERE slug='hommes-chaussures')),
('Espadrilles', 'hommes-espadrilles', (SELECT id FROM categories WHERE slug='hommes-chaussures')),
('Mules et sabots', 'hommes-mules-sabots', (SELECT id FROM categories WHERE slug='hommes-chaussures')),
('Claquettes et tongs', 'hommes-claquettes-tongs', (SELECT id FROM categories WHERE slug='hommes-chaussures')),
('Chaussons', 'hommes-chaussons', (SELECT id FROM categories WHERE slug='hommes-chaussures'))
ON CONFLICT DO NOTHING;

-- Chaussures de sport
INSERT INTO categories (name, slug, parent_id)
VALUES
('Chaussures de sport', 'hommes-chaussures-sport',
 (SELECT id FROM categories WHERE slug='hommes-chaussures'))
ON CONFLICT DO NOTHING;

INSERT INTO categories (name, slug, parent_id)
VALUES
('Foot', 'hommes-foot', (SELECT id FROM categories WHERE slug='hommes-chaussures-sport')),
('Randonnée', 'hommes-randonnee', (SELECT id FROM categories WHERE slug='hommes-chaussures-sport')),
('Fitness', 'hommes-fitness', (SELECT id FROM categories WHERE slug='hommes-chaussures-sport'))
ON CONFLICT DO NOTHING;

-- =====================================================
-- ACCESSOIRES
-- =====================================================
INSERT INTO categories (name, slug, parent_id)
VALUES
('Sacs et sacoches', 'hommes-sacs-sacoches', (SELECT id FROM categories WHERE slug='hommes-accessoires')),
('Ceintures', 'hommes-ceintures', (SELECT id FROM categories WHERE slug='hommes-accessoires')),
('Gants', 'hommes-gants', (SELECT id FROM categories WHERE slug='hommes-accessoires')),
('Chapeaux et casquettes', 'hommes-chapeaux-casquettes', (SELECT id FROM categories WHERE slug='hommes-accessoires')),
('Bijoux', 'hommes-bijoux', (SELECT id FROM categories WHERE slug='hommes-accessoires')),
('Écharpes', 'hommes-echarpes', (SELECT id FROM categories WHERE slug='hommes-accessoires')),
('Lunettes de soleil', 'hommes-lunettes-soleil', (SELECT id FROM categories WHERE slug='hommes-accessoires')),
('Cravates et nœuds papillon', 'hommes-cravates-noeuds', (SELECT id FROM categories WHERE slug='hommes-accessoires')),
('Montres', 'hommes-montres', (SELECT id FROM categories WHERE slug='hommes-accessoires'))
ON CONFLICT DO NOTHING;

-- Sacs et sacoches > détails
INSERT INTO categories (name, slug, parent_id)
VALUES
('Sacs à dos', 'hommes-sacs-dos', (SELECT id FROM categories WHERE slug='hommes-sacs-sacoches')),
('Sacs de sport', 'hommes-sacs-sport', (SELECT id FROM categories WHERE slug='hommes-sacs-sacoches')),
('Sacoches', 'hommes-sacoches', (SELECT id FROM categories WHERE slug='hommes-sacs-sacoches'))
ON CONFLICT DO NOTHING;

-- Chapeaux et casquettes > détails
INSERT INTO categories (name, slug, parent_id)
VALUES
('Bonnets', 'hommes-bonnets', (SELECT id FROM categories WHERE slug='hommes-chapeaux-casquettes')),
('Casquettes', 'hommes-casquettes', (SELECT id FROM categories WHERE slug='hommes-chapeaux-casquettes')),
('Chapeaux', 'hommes-chapeaux', (SELECT id FROM categories WHERE slug='hommes-chapeaux-casquettes'))
ON CONFLICT DO NOTHING;

-- Bijoux > détails
INSERT INTO categories (name, slug, parent_id)
VALUES
('Bracelets', 'hommes-bracelets', (SELECT id FROM categories WHERE slug='hommes-bijoux')),
('Colliers', 'hommes-colliers', (SELECT id FROM categories WHERE slug='hommes-bijoux')),
('Bagues', 'hommes-bagues', (SELECT id FROM categories WHERE slug='hommes-bijoux'))
ON CONFLICT DO NOTHING;

-- =====================================================
-- SOINS
-- =====================================================
INSERT INTO categories (name, slug, parent_id)
VALUES
('Soins visage', 'hommes-soins-visage', (SELECT id FROM categories WHERE slug='hommes-soins')),
('Soins cheveux', 'hommes-soins-cheveux', (SELECT id FROM categories WHERE slug='hommes-soins')),
('Parfums', 'hommes-parfums', (SELECT id FROM categories WHERE slug='hommes-soins'))
ON CONFLICT DO NOTHING;
