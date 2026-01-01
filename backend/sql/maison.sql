-- =====================================================
-- Racine
-- =====================================================
INSERT INTO categories (name, slug, parent_id)
VALUES ('Maison & Déco', 'maison-deco', NULL)
ON CONFLICT DO NOTHING;

-- =====================================================
-- Niveau 1
-- =====================================================
INSERT INTO categories (name, slug, parent_id)
VALUES
('Mobilier', 'maison-mobilier', (SELECT id FROM categories WHERE slug='maison-deco')),
('Décoration', 'maison-decoration', (SELECT id FROM categories WHERE slug='maison-deco')),
('Luminaires', 'maison-luminaires', (SELECT id FROM categories WHERE slug='maison-deco')),
('Textile maison', 'maison-textile', (SELECT id FROM categories WHERE slug='maison-deco')),
('Cuisine & Salle à manger', 'maison-cuisine-salle-manger', (SELECT id FROM categories WHERE slug='maison-deco')),
('Salle de bain', 'maison-salle-bain', (SELECT id FROM categories WHERE slug='maison-deco')),
('Rangement & Organisation', 'maison-rangement-organisation', (SELECT id FROM categories WHERE slug='maison-deco')),
('Jardin, Balcon & Extérieur', 'maison-jardin-exterieur', (SELECT id FROM categories WHERE slug='maison-deco')),
('Entretien & Maison pratique', 'maison-entretien-pratique', (SELECT id FROM categories WHERE slug='maison-deco'))
ON CONFLICT DO NOTHING;

-- =====================================================
-- MOBILIER
-- =====================================================
INSERT INTO categories (name, slug, parent_id)
VALUES
('Canapés et fauteuils', 'mobilier-canapes-fauteuils', (SELECT id FROM categories WHERE slug='maison-mobilier')),
('Chaises et tabourets', 'mobilier-chaises-tabourets', (SELECT id FROM categories WHERE slug='maison-mobilier')),
('Tables', 'mobilier-tables', (SELECT id FROM categories WHERE slug='maison-mobilier')),
('Lits et têtes de lit', 'mobilier-lits-tetes', (SELECT id FROM categories WHERE slug='maison-mobilier')),
('Rangements', 'mobilier-rangements', (SELECT id FROM categories WHERE slug='maison-mobilier')),
('Meubles d’entrée', 'mobilier-meubles-entree', (SELECT id FROM categories WHERE slug='maison-mobilier'))
ON CONFLICT DO NOTHING;

-- Tables > détails
INSERT INTO categories (name, slug, parent_id)
VALUES
('Tables basses', 'mobilier-tables-basses', (SELECT id FROM categories WHERE slug='mobilier-tables')),
('Tables à manger', 'mobilier-tables-manger', (SELECT id FROM categories WHERE slug='mobilier-tables')),
('Tables d’appoint', 'mobilier-tables-appoint', (SELECT id FROM categories WHERE slug='mobilier-tables')),
('Tables de chevet', 'mobilier-tables-chevet', (SELECT id FROM categories WHERE slug='mobilier-tables'))
ON CONFLICT DO NOTHING;

-- Rangements > détails
INSERT INTO categories (name, slug, parent_id)
VALUES
('Armoires', 'mobilier-armoires', (SELECT id FROM categories WHERE slug='mobilier-rangements')),
('Commodes', 'mobilier-commodes', (SELECT id FROM categories WHERE slug='mobilier-rangements')),
('Étagères', 'mobilier-etageres', (SELECT id FROM categories WHERE slug='mobilier-rangements')),
('Bibliothèques', 'mobilier-bibliotheques', (SELECT id FROM categories WHERE slug='mobilier-rangements')),
('Meubles TV', 'mobilier-meubles-tv', (SELECT id FROM categories WHERE slug='mobilier-rangements'))
ON CONFLICT DO NOTHING;

-- =====================================================
-- DÉCORATION
-- =====================================================
INSERT INTO categories (name, slug, parent_id)
VALUES
('Miroirs', 'decoration-miroirs', (SELECT id FROM categories WHERE slug='maison-decoration')),
('Cadres et affiches', 'decoration-cadres-affiches', (SELECT id FROM categories WHERE slug='maison-decoration')),
('Horloges', 'decoration-horloges', (SELECT id FROM categories WHERE slug='maison-decoration')),
('Vases et cache-pots', 'decoration-vases-cachepots', (SELECT id FROM categories WHERE slug='maison-decoration')),
('Bougies et photophores', 'decoration-bougies-photophores', (SELECT id FROM categories WHERE slug='maison-decoration')),
('Objets décoratifs', 'decoration-objets', (SELECT id FROM categories WHERE slug='maison-decoration')),
('Décoration murale', 'decoration-murale', (SELECT id FROM categories WHERE slug='maison-decoration')),
('Décoration de table', 'decoration-table', (SELECT id FROM categories WHERE slug='maison-decoration'))
ON CONFLICT DO NOTHING;

-- =====================================================
-- LUMINAIRES
-- =====================================================
INSERT INTO categories (name, slug, parent_id)
VALUES
('Lampes à poser', 'luminaires-lampes-poser', (SELECT id FROM categories WHERE slug='maison-luminaires')),
('Lampadaires', 'luminaires-lampadaires', (SELECT id FROM categories WHERE slug='maison-luminaires')),
('Suspensions', 'luminaires-suspensions', (SELECT id FROM categories WHERE slug='maison-luminaires')),
('Appliques murales', 'luminaires-appliques', (SELECT id FROM categories WHERE slug='maison-luminaires')),
('Plafonniers', 'luminaires-plafonniers', (SELECT id FROM categories WHERE slug='maison-luminaires')),
('Guirlandes lumineuses', 'luminaires-guirlandes', (SELECT id FROM categories WHERE slug='maison-luminaires'))
ON CONFLICT DO NOTHING;

-- =====================================================
-- TEXTILE MAISON
-- =====================================================
INSERT INTO categories (name, slug, parent_id)
VALUES
('Coussins et housses', 'textile-coussins-housses', (SELECT id FROM categories WHERE slug='maison-textile')),
('Plaids et couvertures', 'textile-plaids-couvertures', (SELECT id FROM categories WHERE slug='maison-textile')),
('Rideaux et voilages', 'textile-rideaux-voilages', (SELECT id FROM categories WHERE slug='maison-textile')),
('Tapis', 'textile-tapis', (SELECT id FROM categories WHERE slug='maison-textile')),
('Linge de lit', 'textile-linge-lit', (SELECT id FROM categories WHERE slug='maison-textile')),
('Linge de bain', 'textile-linge-bain', (SELECT id FROM categories WHERE slug='maison-textile'))
ON CONFLICT DO NOTHING;

-- Linge de lit > détails
INSERT INTO categories (name, slug, parent_id)
VALUES
('Draps', 'linge-lit-draps', (SELECT id FROM categories WHERE slug='textile-linge-lit')),
('Housses de couette', 'linge-lit-housses-couette', (SELECT id FROM categories WHERE slug='textile-linge-lit')),
('Taies d’oreiller', 'linge-lit-taies', (SELECT id FROM categories WHERE slug='textile-linge-lit'))
ON CONFLICT DO NOTHING;

-- Linge de bain > détails
INSERT INTO categories (name, slug, parent_id)
VALUES
('Serviettes', 'linge-bain-serviettes', (SELECT id FROM categories WHERE slug='textile-linge-bain')),
('Peignoirs', 'linge-bain-peignoirs', (SELECT id FROM categories WHERE slug='textile-linge-bain')),
('Tapis de bain', 'linge-bain-tapis', (SELECT id FROM categories WHERE slug='textile-linge-bain'))
ON CONFLICT DO NOTHING;

-- =====================================================
-- CUISINE & SALLE À MANGER
-- =====================================================
INSERT INTO categories (name, slug, parent_id)
VALUES
('Vaisselle', 'cuisine-vaisselle', (SELECT id FROM categories WHERE slug='maison-cuisine-salle-manger')),
('Ustensiles de cuisine', 'cuisine-ustensiles', (SELECT id FROM categories WHERE slug='maison-cuisine-salle-manger')),
('Accessoires de table', 'cuisine-accessoires-table', (SELECT id FROM categories WHERE slug='maison-cuisine-salle-manger')),
('Boîtes de rangement alimentaire', 'cuisine-boites-rangement', (SELECT id FROM categories WHERE slug='maison-cuisine-salle-manger')),
('Textiles de cuisine', 'cuisine-textiles', (SELECT id FROM categories WHERE slug='maison-cuisine-salle-manger'))
ON CONFLICT DO NOTHING;

-- Vaisselle > détails
INSERT INTO categories (name, slug, parent_id)
VALUES
('Assiettes', 'vaisselle-assiettes', (SELECT id FROM categories WHERE slug='cuisine-vaisselle')),
('Bols', 'vaisselle-bols', (SELECT id FROM categories WHERE slug='cuisine-vaisselle')),
('Verres', 'vaisselle-verres', (SELECT id FROM categories WHERE slug='cuisine-vaisselle')),
('Tasses et mugs', 'vaisselle-tasses-mugs', (SELECT id FROM categories WHERE slug='cuisine-vaisselle'))
ON CONFLICT DO NOTHING;

-- Textiles de cuisine > détails
INSERT INTO categories (name, slug, parent_id)
VALUES
('Nappes', 'textile-cuisine-nappes', (SELECT id FROM categories WHERE slug='cuisine-textiles')),
('Sets de table', 'textile-cuisine-sets-table', (SELECT id FROM categories WHERE slug='cuisine-textiles')),
('Torchons', 'textile-cuisine-torchons', (SELECT id FROM categories WHERE slug='cuisine-textiles')),
('Tabliers', 'textile-cuisine-tabliers', (SELECT id FROM categories WHERE slug='cuisine-textiles'))
ON CONFLICT DO NOTHING;

-- =====================================================
-- SALLE DE BAIN
-- =====================================================
INSERT INTO categories (name, slug, parent_id)
VALUES
('Accessoires de salle de bain', 'sdb-accessoires', (SELECT id FROM categories WHERE slug='maison-salle-bain')),
('Rideaux de douche', 'sdb-rideaux-douche', (SELECT id FROM categories WHERE slug='maison-salle-bain')),
('Tapis de bain', 'sdb-tapis-bain', (SELECT id FROM categories WHERE slug='maison-salle-bain')),
('Rangements salle de bain', 'sdb-rangements', (SELECT id FROM categories WHERE slug='maison-salle-bain')),
('Distributeurs et porte-savons', 'sdb-distributeurs-savons', (SELECT id FROM categories WHERE slug='maison-salle-bain'))
ON CONFLICT DO NOTHING;

-- =====================================================
-- RANGEMENT & ORGANISATION
-- =====================================================
INSERT INTO categories (name, slug, parent_id)
VALUES
('Boîtes et paniers', 'rangement-boites-paniers', (SELECT id FROM categories WHERE slug='maison-rangement-organisation')),
('Coffres de rangement', 'rangement-coffres', (SELECT id FROM categories WHERE slug='maison-rangement-organisation')),
('Porte-manteaux', 'rangement-porte-manteaux', (SELECT id FROM categories WHERE slug='maison-rangement-organisation')),
('Patères', 'rangement-pateres', (SELECT id FROM categories WHERE slug='maison-rangement-organisation')),
('Rangements modulables', 'rangement-modulables', (SELECT id FROM categories WHERE slug='maison-rangement-organisation'))
ON CONFLICT DO NOTHING;

-- =====================================================
-- JARDIN, BALCON & EXTÉRIEUR
-- =====================================================
INSERT INTO categories (name, slug, parent_id)
VALUES
('Mobilier d’extérieur', 'jardin-mobilier', (SELECT id FROM categories WHERE slug='maison-jardin-exterieur')),
('Décoration extérieure', 'jardin-decoration', (SELECT id FROM categories WHERE slug='maison-jardin-exterieur')),
('Luminaires extérieurs', 'jardin-luminaires', (SELECT id FROM categories WHERE slug='maison-jardin-exterieur')),
('Pots et jardinières', 'jardin-pots-jardinieres', (SELECT id FROM categories WHERE slug='maison-jardin-exterieur')),
('Textiles d’extérieur', 'jardin-textiles', (SELECT id FROM categories WHERE slug='maison-jardin-exterieur')),
('Barbecues et accessoires', 'jardin-barbecues', (SELECT id FROM categories WHERE slug='maison-jardin-exterieur'))
ON CONFLICT DO NOTHING;

-- =====================================================
-- ENTRETIEN & MAISON PRATIQUE
-- =====================================================
INSERT INTO categories (name, slug, parent_id)
VALUES
('Produits d’entretien', 'entretien-produits', (SELECT id FROM categories WHERE slug='maison-entretien-pratique')),
('Accessoires de nettoyage', 'entretien-accessoires-nettoyage', (SELECT id FROM categories WHERE slug='maison-entretien-pratique')),
('Buanderie', 'entretien-buanderie', (SELECT id FROM categories WHERE slug='maison-entretien-pratique')),
('Rangement ménage', 'entretien-rangement-menage', (SELECT id FROM categories WHERE slug='maison-entretien-pratique')),
('Autres accessoires maison', 'entretien-autres-accessoires', (SELECT id FROM categories WHERE slug='maison-entretien-pratique'))
ON CONFLICT DO NOTHING;
