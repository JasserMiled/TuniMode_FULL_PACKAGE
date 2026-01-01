-- =====================================================
-- Racine
-- =====================================================
INSERT INTO categories (name, slug, parent_id)
VALUES ('Femmes', 'femmes', NULL)
ON CONFLICT DO NOTHING;

-- =====================================================
-- Niveau 1
-- =====================================================
INSERT INTO categories (name, slug, parent_id)
VALUES
('Vêtements', 'femmes-vetements', (SELECT id FROM categories WHERE slug='femmes')),
('Chaussures', 'femmes-chaussures', (SELECT id FROM categories WHERE slug='femmes')),
('Soins & Beauté', 'femmes-soins-beaute', (SELECT id FROM categories WHERE slug='femmes'))
ON CONFLICT DO NOTHING;

-- =====================================================
-- VÊTEMENTS
-- =====================================================

-- Manteaux & vestes
INSERT INTO categories (name, slug, parent_id)
VALUES
('Manteaux & vestes', 'femmes-manteaux-vestes',
 (SELECT id FROM categories WHERE slug='femmes-vetements'))
ON CONFLICT DO NOTHING;

-- Manteaux
INSERT INTO categories (name, slug, parent_id)
VALUES
('Manteaux', 'femmes-manteaux',
 (SELECT id FROM categories WHERE slug='femmes-manteaux-vestes'))
ON CONFLICT DO NOTHING;

INSERT INTO categories (name, slug, parent_id)
VALUES
('Parkas', 'femmes-parkas', (SELECT id FROM categories WHERE slug='femmes-manteaux')),
('Trenchs', 'femmes-trenchs', (SELECT id FROM categories WHERE slug='femmes-manteaux')),
('Cabans', 'femmes-cabans', (SELECT id FROM categories WHERE slug='femmes-manteaux')),
('Autres manteaux', 'femmes-autres-manteaux', (SELECT id FROM categories WHERE slug='femmes-manteaux'))
ON CONFLICT DO NOTHING;

-- Vestes
INSERT INTO categories (name, slug, parent_id)
VALUES
('Vestes', 'femmes-vestes',
 (SELECT id FROM categories WHERE slug='femmes-manteaux-vestes'))
ON CONFLICT DO NOTHING;

INSERT INTO categories (name, slug, parent_id)
VALUES
('Doudounes & vestes matelassées', 'femmes-doudounes',
 (SELECT id FROM categories WHERE slug='femmes-vestes')),
('Vestes en jean & blousons', 'femmes-vestes-jean',
 (SELECT id FROM categories WHERE slug='femmes-vestes')),
('Vestes de sport & coupe-vent', 'femmes-vestes-sport',
 (SELECT id FROM categories WHERE slug='femmes-vestes')),
('Autres vestes', 'femmes-autres-vestes',
 (SELECT id FROM categories WHERE slug='femmes-vestes'))
ON CONFLICT DO NOTHING;

-- Capes & ponchos
INSERT INTO categories (name, slug, parent_id)
VALUES
('Capes & ponchos', 'femmes-capes-ponchos',
 (SELECT id FROM categories WHERE slug='femmes-manteaux-vestes'))
ON CONFLICT DO NOTHING;

-- =====================================================
-- Sweats & pulls
-- =====================================================
INSERT INTO categories (name, slug, parent_id)
VALUES
('Sweats & pulls', 'femmes-sweats-pulls',
 (SELECT id FROM categories WHERE slug='femmes-vetements'))
ON CONFLICT DO NOTHING;

INSERT INTO categories (name, slug, parent_id)
VALUES
('Sweats à capuche', 'femmes-sweats-capuche',
 (SELECT id FROM categories WHERE slug='femmes-sweats-pulls')),
('Sweats sans capuche', 'femmes-sweats-sans-capuche',
 (SELECT id FROM categories WHERE slug='femmes-sweats-pulls')),
('Pulls', 'femmes-pulls',
 (SELECT id FROM categories WHERE slug='femmes-sweats-pulls'))
ON CONFLICT DO NOTHING;

-- =====================================================
-- Robes
-- =====================================================
INSERT INTO categories (name, slug, parent_id)
VALUES
('Robes', 'femmes-robes',
 (SELECT id FROM categories WHERE slug='femmes-vetements'))
ON CONFLICT DO NOTHING;

INSERT INTO categories (name, slug, parent_id)
VALUES
('Mini', 'femmes-robes-mini', (SELECT id FROM categories WHERE slug='femmes-robes')),
('Longueur genou', 'femmes-robes-genou', (SELECT id FROM categories WHERE slug='femmes-robes')),
('Longues', 'femmes-robes-longues', (SELECT id FROM categories WHERE slug='femmes-robes')),
('Robes d’hiver', 'femmes-robes-hiver', (SELECT id FROM categories WHERE slug='femmes-robes')),
('Robes d’été', 'femmes-robes-ete', (SELECT id FROM categories WHERE slug='femmes-robes')),
('Robes de soirée & occasions', 'femmes-robes-soiree', (SELECT id FROM categories WHERE slug='femmes-robes'))
ON CONFLICT DO NOTHING;

-- =====================================================
-- Jupes
-- =====================================================
INSERT INTO categories (name, slug, parent_id)
VALUES
('Jupes', 'femmes-jupes',
 (SELECT id FROM categories WHERE slug='femmes-vetements'))
ON CONFLICT DO NOTHING;

INSERT INTO categories (name, slug, parent_id)
VALUES
('Courtes', 'femmes-jupes-courtes', (SELECT id FROM categories WHERE slug='femmes-jupes')),
('Longueur genou', 'femmes-jupes-genou', (SELECT id FROM categories WHERE slug='femmes-jupes')),
('Longues', 'femmes-jupes-longues', (SELECT id FROM categories WHERE slug='femmes-jupes')),
('Jupes-shorts', 'femmes-jupes-shorts', (SELECT id FROM categories WHERE slug='femmes-jupes'))
ON CONFLICT DO NOTHING;
-- =====================================================
-- Ajout catégories directes sous Vêtements
-- =====================================================
INSERT INTO categories (name, slug, parent_id)
VALUES
('Jelbab', 'femmes-jelbab',
 (SELECT id FROM categories WHERE slug='femmes-vetements')),
('Abaya', 'femmes-abaya',
 (SELECT id FROM categories WHERE slug='femmes-vetements'))
ON CONFLICT DO NOTHING;

-- =====================================================
-- Hauts
-- =====================================================
INSERT INTO categories (name, slug, parent_id)
VALUES
('Hauts', 'femmes-hauts',
 (SELECT id FROM categories WHERE slug='femmes-vetements'))
ON CONFLICT DO NOTHING;

INSERT INTO categories (name, slug, parent_id)
VALUES
('Chemises & blouses', 'femmes-chemises-blouses', (SELECT id FROM categories WHERE slug='femmes-hauts')),
('T-shirts & débardeurs', 'femmes-tshirts-debardeurs', (SELECT id FROM categories WHERE slug='femmes-hauts')),
('Tops & bodies', 'femmes-tops-bodies', (SELECT id FROM categories WHERE slug='femmes-hauts')),
('Autres hauts', 'femmes-autres-hauts', (SELECT id FROM categories WHERE slug='femmes-hauts'))
ON CONFLICT DO NOTHING;


-- Pantalons & shorts
-- =====================================================
INSERT INTO categories (name, slug, parent_id)
VALUES
('Pantalons & shorts', 'femmes-pantalons-shorts',
 (SELECT id FROM categories WHERE slug='femmes-vetements'))
ON CONFLICT DO NOTHING;

-- Jeans
INSERT INTO categories (name, slug, parent_id)
VALUES
('Jeans', 'femmes-jeans',
 (SELECT id FROM categories WHERE slug='femmes-pantalons-shorts'))
ON CONFLICT DO NOTHING;

INSERT INTO categories (name, slug, parent_id)
VALUES
('Jeans boyfriend', 'femmes-jeans-boyfriend', (SELECT id FROM categories WHERE slug='femmes-jeans')),
('Jeans courts', 'femmes-jeans-courts', (SELECT id FROM categories WHERE slug='femmes-jeans')),
('Jeans évasés', 'femmes-jeans-evasés', (SELECT id FROM categories WHERE slug='femmes-jeans')),
('Jeans taille haute', 'femmes-jeans-taille-haute', (SELECT id FROM categories WHERE slug='femmes-jeans')),
('Jeans troués', 'femmes-jeans-troués', (SELECT id FROM categories WHERE slug='femmes-jeans')),
('Jeans skinny', 'femmes-jeans-skinny', (SELECT id FROM categories WHERE slug='femmes-jeans')),
('Jeans droits', 'femmes-jeans-droits', (SELECT id FROM categories WHERE slug='femmes-jeans')),
('Autres jeans', 'femmes-autres-jeans', (SELECT id FROM categories WHERE slug='femmes-jeans'))
ON CONFLICT DO NOTHING;

INSERT INTO categories (name, slug, parent_id)
VALUES
('Pantalons & leggings', 'femmes-pantalons-leggings',
 (SELECT id FROM categories WHERE slug='femmes-pantalons-shorts')),
('Shorts & pantacourts', 'femmes-shorts-pantacourts',
 (SELECT id FROM categories WHERE slug='femmes-pantalons-shorts'))
ON CONFLICT DO NOTHING;

-- =====================================================
-- Combinaisons
-- =====================================================
INSERT INTO categories (name, slug, parent_id)
VALUES
('Combinaisons', 'femmes-combinaisons',
 (SELECT id FROM categories WHERE slug='femmes-vetements'))
ON CONFLICT DO NOTHING;

INSERT INTO categories (name, slug, parent_id)
VALUES
('Combinaisons', 'femmes-combinaisons-longues', (SELECT id FROM categories WHERE slug='femmes-combinaisons')),
('Combishorts', 'femmes-combishorts', (SELECT id FROM categories WHERE slug='femmes-combinaisons'))
ON CONFLICT DO NOTHING;

-- =====================================================
-- Maillots de bain
-- =====================================================
INSERT INTO categories (name, slug, parent_id)
VALUES
('Maillots de bain', 'femmes-maillots-bain',
 (SELECT id FROM categories WHERE slug='femmes-vetements'))
ON CONFLICT DO NOTHING;

INSERT INTO categories (name, slug, parent_id)
VALUES
('Une pièce', 'femmes-maillot-une-piece', (SELECT id FROM categories WHERE slug='femmes-maillots-bain')),
('Deux pièces', 'femmes-maillot-deux-pieces', (SELECT id FROM categories WHERE slug='femmes-maillots-bain')),
('Burkini', 'femmes-burkini', (SELECT id FROM categories WHERE slug='femmes-maillots-bain')),
('Accessoires de plage', 'femmes-accessoires-plage', (SELECT id FROM categories WHERE slug='femmes-maillots-bain'))
ON CONFLICT DO NOTHING;

-- =====================================================
-- Lingerie & nuit
-- =====================================================
INSERT INTO categories (name, slug, parent_id)
VALUES
('Lingerie & nuit', 'femmes-lingerie-nuit',
 (SELECT id FROM categories WHERE slug='femmes-vetements'))
ON CONFLICT DO NOTHING;

INSERT INTO categories (name, slug, parent_id)
VALUES
('Lingerie', 'femmes-lingerie', (SELECT id FROM categories WHERE slug='femmes-lingerie-nuit')),
('Pyjamas & peignoirs', 'femmes-pyjamas-peignoirs', (SELECT id FROM categories WHERE slug='femmes-lingerie-nuit')),
('Collants & chaussettes', 'femmes-collants-chaussettes', (SELECT id FROM categories WHERE slug='femmes-lingerie-nuit'))
ON CONFLICT DO NOTHING;

-- =====================================================
-- Maternité
-- =====================================================
INSERT INTO categories (name, slug, parent_id)
VALUES
('Maternité', 'femmes-maternite',
 (SELECT id FROM categories WHERE slug='femmes-vetements'))
ON CONFLICT DO NOTHING;

INSERT INTO categories (name, slug, parent_id)
VALUES
('Vêtements maternité', 'femmes-vetements-maternite', (SELECT id FROM categories WHERE slug='femmes-maternite')),
('Lingerie maternité', 'femmes-lingerie-maternite', (SELECT id FROM categories WHERE slug='femmes-maternite'))
ON CONFLICT DO NOTHING;

-- =====================================================
-- Traditions
-- =====================================================
INSERT INTO categories (name, slug, parent_id)
VALUES
('Traditions', 'femmes-traditions',
 (SELECT id FROM categories WHERE slug='femmes-vetements'))
ON CONFLICT DO NOTHING;

INSERT INTO categories (name, slug, parent_id)
VALUES
('Jebba', 'femmes-jebba', (SELECT id FROM categories WHERE slug='femmes-traditions')),
('Koftan', 'femmes-koftan', (SELECT id FROM categories WHERE slug='femmes-traditions')),
('Autres tenues traditionnelles', 'femmes-autres-traditions', (SELECT id FROM categories WHERE slug='femmes-traditions'))
ON CONFLICT DO NOTHING;

-- =====================================================
-- Vêtements de sport
-- =====================================================
INSERT INTO categories (name, slug, parent_id)
VALUES
('Vêtements de sport', 'femmes-vetements-sport',
 (SELECT id FROM categories WHERE slug='femmes-vetements'))
ON CONFLICT DO NOTHING;

-- =====================================================
-- CHAUSSURES
-- =====================================================
INSERT INTO categories (name, slug, parent_id)
VALUES
('Plates', 'femmes-chaussures-plates', (SELECT id FROM categories WHERE slug='femmes-chaussures')),
('Talons', 'femmes-talons', (SELECT id FROM categories WHERE slug='femmes-chaussures')),
('Baskets', 'femmes-baskets', (SELECT id FROM categories WHERE slug='femmes-chaussures'))
ON CONFLICT DO NOTHING;

-- Plates
INSERT INTO categories (name, slug, parent_id)
VALUES
('Ballerines', 'femmes-ballerines', (SELECT id FROM categories WHERE slug='femmes-chaussures-plates')),
('Mocassins', 'femmes-mocassins', (SELECT id FROM categories WHERE slug='femmes-chaussures-plates')),
('Espadrilles', 'femmes-espadrilles', (SELECT id FROM categories WHERE slug='femmes-chaussures-plates')),
('Sandales', 'femmes-sandales', (SELECT id FROM categories WHERE slug='femmes-chaussures-plates'))
ON CONFLICT DO NOTHING;

-- Bottes
INSERT INTO categories (name, slug, parent_id)
VALUES
('Bottes', 'femmes-bottes', (SELECT id FROM categories WHERE slug='femmes-chaussures'))
ON CONFLICT DO NOTHING;

INSERT INTO categories (name, slug, parent_id)
VALUES
('Bottines', 'femmes-bottines', (SELECT id FROM categories WHERE slug='femmes-bottes')),
('Bottes hautes', 'femmes-bottes-hautes', (SELECT id FROM categories WHERE slug='femmes-bottes')),
('Autres bottes', 'femmes-autres-bottes', (SELECT id FROM categories WHERE slug='femmes-bottes'))
ON CONFLICT DO NOTHING;

-- Intérieur
INSERT INTO categories (name, slug, parent_id)
VALUES
('Intérieur', 'femmes-chaussures-interieur', (SELECT id FROM categories WHERE slug='femmes-chaussures'))
ON CONFLICT DO NOTHING;

INSERT INTO categories (name, slug, parent_id)
VALUES
('Chaussons & pantoufles', 'femmes-chaussons-pantoufles',
 (SELECT id FROM categories WHERE slug='femmes-chaussures-interieur'))
ON CONFLICT DO NOTHING;

-- Chaussures de sport
INSERT INTO categories (name, slug, parent_id)
VALUES
('Chaussures de sport', 'femmes-chaussures-sport', (SELECT id FROM categories WHERE slug='femmes-chaussures'))
ON CONFLICT DO NOTHING;

INSERT INTO categories (name, slug, parent_id)
VALUES
('Running & fitness', 'femmes-running-fitness', (SELECT id FROM categories WHERE slug='femmes-chaussures-sport')),
('Randonnée', 'femmes-randonnee', (SELECT id FROM categories WHERE slug='femmes-chaussures-sport')),
('Danse', 'femmes-danse', (SELECT id FROM categories WHERE slug='femmes-chaussures-sport')),
('Aquatiques', 'femmes-chaussures-aquatiques', (SELECT id FROM categories WHERE slug='femmes-chaussures-sport'))
ON CONFLICT DO NOTHING;

-- =====================================================
-- SOINS & BEAUTÉ
-- =====================================================
INSERT INTO categories (name, slug, parent_id)
VALUES
('Maquillage', 'femmes-maquillage', (SELECT id FROM categories WHERE slug='femmes-soins-beaute')),
('Parfums', 'femmes-parfums', (SELECT id FROM categories WHERE slug='femmes-soins-beaute')),
('Soins', 'femmes-soins', (SELECT id FROM categories WHERE slug='femmes-soins-beaute')),
('Accessoires de beauté', 'femmes-accessoires-beaute', (SELECT id FROM categories WHERE slug='femmes-soins-beaute')),
('Autres produits beauté', 'femmes-autres-beaute', (SELECT id FROM categories WHERE slug='femmes-soins-beaute'))
ON CONFLICT DO NOTHING;

-- Soins > détails
INSERT INTO categories (name, slug, parent_id)
VALUES
('Visage', 'femmes-soins-visage', (SELECT id FROM categories WHERE slug='femmes-soins')),
('Corps', 'femmes-soins-corps', (SELECT id FROM categories WHERE slug='femmes-soins')),
('Cheveux', 'femmes-soins-cheveux', (SELECT id FROM categories WHERE slug='femmes-soins')),
('Mains & ongles', 'femmes-soins-mains-ongles', (SELECT id FROM categories WHERE slug='femmes-soins'))
ON CONFLICT DO NOTHING;

-- Accessoires de beauté > détails
INSERT INTO categories (name, slug, parent_id)
VALUES
('Maquillage', 'femmes-accessoires-maquillage', (SELECT id FROM categories WHERE slug='femmes-accessoires-beaute')),
('Soins visage & corps', 'femmes-accessoires-soins', (SELECT id FROM categories WHERE slug='femmes-accessoires-beaute')),
('Cheveux & ongles', 'femmes-accessoires-cheveux-ongles', (SELECT id FROM categories WHERE slug='femmes-accessoires-beaute'))
ON CONFLICT DO NOTHING;
