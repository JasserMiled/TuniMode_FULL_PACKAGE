-- =====================================================
-- Racine
-- =====================================================
INSERT INTO categories (name, slug, parent_id)
VALUES ('Enfants', 'enfants', NULL)
ON CONFLICT DO NOTHING;

-- =====================================================
-- Niveau 1
-- =====================================================
INSERT INTO categories (name, slug, parent_id)
VALUES
('Vêtements pour filles', 'enfants-filles', (SELECT id FROM categories WHERE slug='enfants')),
('Vêtements pour garçons', 'enfants-garcons', (SELECT id FROM categories WHERE slug='enfants')),
('Autres articles pour bébé et enfant', 'enfants-autres-articles', (SELECT id FROM categories WHERE slug='enfants'))
ON CONFLICT DO NOTHING;

-- =====================================================
-- FILLES
-- =====================================================

-- Bébé filles
INSERT INTO categories (name, slug, parent_id)
VALUES
('Bébé filles', 'filles-bebe', (SELECT id FROM categories WHERE slug='enfants-filles'))
ON CONFLICT DO NOTHING;

INSERT INTO categories (name, slug, parent_id)
VALUES
('Combinaisons', 'filles-bebe-combinaisons', (SELECT id FROM categories WHERE slug='filles-bebe')),
('Bodies', 'filles-bebe-bodies', (SELECT id FROM categories WHERE slug='filles-bebe')),
('Grenouillères', 'filles-bebe-grenouilleres', (SELECT id FROM categories WHERE slug='filles-bebe')),
('Ensembles', 'filles-bebe-ensembles', (SELECT id FROM categories WHERE slug='filles-bebe')),
('Autre', 'filles-bebe-autre', (SELECT id FROM categories WHERE slug='filles-bebe'))
ON CONFLICT DO NOTHING;

-- Chaussures filles
INSERT INTO categories (name, slug, parent_id)
VALUES
('Chaussures', 'filles-chaussures', (SELECT id FROM categories WHERE slug='enfants-filles'))
ON CONFLICT DO NOTHING;

INSERT INTO categories (name, slug, parent_id)
VALUES
('Chaussures bébé', 'filles-chaussures-bebe', (SELECT id FROM categories WHERE slug='filles-chaussures')),
('Ballerines', 'filles-ballerines', (SELECT id FROM categories WHERE slug='filles-chaussures')),
('Mocassins et slip-ons', 'filles-mocassins-slipons', (SELECT id FROM categories WHERE slug='filles-chaussures')),
('Bottes', 'filles-bottes', (SELECT id FROM categories WHERE slug='filles-chaussures')),
('Sandales et tongs', 'filles-sandales-tongs', (SELECT id FROM categories WHERE slug='filles-chaussures')),
('Chaussures habillées', 'filles-chaussures-habillees', (SELECT id FROM categories WHERE slug='filles-chaussures')),
('Chaussons et pantoufles', 'filles-chaussons-pantoufles', (SELECT id FROM categories WHERE slug='filles-chaussures')),
('Chaussures de sport', 'filles-chaussures-sport', (SELECT id FROM categories WHERE slug='filles-chaussures')),
('Baskets', 'filles-baskets', (SELECT id FROM categories WHERE slug='filles-chaussures'))
ON CONFLICT DO NOTHING;

-- Vêtements d’extérieur filles
INSERT INTO categories (name, slug, parent_id)
VALUES
('Vêtements d’extérieur', 'filles-exterieur', (SELECT id FROM categories WHERE slug='enfants-filles'))
ON CONFLICT DO NOTHING;

INSERT INTO categories (name, slug, parent_id)
VALUES
('Manteaux', 'filles-manteaux', (SELECT id FROM categories WHERE slug='filles-exterieur')),
('Vestes', 'filles-vestes', (SELECT id FROM categories WHERE slug='filles-exterieur')),
('Vêtements de pluie', 'filles-pluie', (SELECT id FROM categories WHERE slug='filles-exterieur'))
ON CONFLICT DO NOTHING;

-- Pulls et sweats filles
INSERT INTO categories (name, slug, parent_id)
VALUES
('Pulls et sweats', 'filles-pulls-sweats', (SELECT id FROM categories WHERE slug='enfants-filles'))
ON CONFLICT DO NOTHING;

INSERT INTO categories (name, slug, parent_id)
VALUES
('Pulls', 'filles-pulls', (SELECT id FROM categories WHERE slug='filles-pulls-sweats')),
('Sweats', 'filles-sweats', (SELECT id FROM categories WHERE slug='filles-pulls-sweats')),
('Sweats à capuche', 'filles-sweats-capuche', (SELECT id FROM categories WHERE slug='filles-pulls-sweats'))
ON CONFLICT DO NOTHING;

-- Tops et t-shirts filles
INSERT INTO categories (name, slug, parent_id)
VALUES
('Tops et t-shirts', 'filles-tops-tshirts', (SELECT id FROM categories WHERE slug='enfants-filles'))
ON CONFLICT DO NOTHING;

INSERT INTO categories (name, slug, parent_id)
VALUES
('T-shirts', 'filles-tshirts', (SELECT id FROM categories WHERE slug='filles-tops-tshirts')),
('Polos', 'filles-polos', (SELECT id FROM categories WHERE slug='filles-tops-tshirts')),
('Chemises et chemisiers', 'filles-chemises-chemisiers', (SELECT id FROM categories WHERE slug='filles-tops-tshirts')),
('Autre', 'filles-tops-autre', (SELECT id FROM categories WHERE slug='filles-tops-tshirts'))
ON CONFLICT DO NOTHING;

-- Jupes et robes
INSERT INTO categories (name, slug, parent_id)
VALUES
('Jupes et robes', 'filles-jupes-robes', (SELECT id FROM categories WHERE slug='enfants-filles'))
ON CONFLICT DO NOTHING;

INSERT INTO categories (name, slug, parent_id)
VALUES
('Robes', 'filles-robes', (SELECT id FROM categories WHERE slug='filles-jupes-robes')),
('Jupes', 'filles-jupes', (SELECT id FROM categories WHERE slug='filles-jupes-robes'))
ON CONFLICT DO NOTHING;

-- Pantalons et shorts filles
INSERT INTO categories (name, slug, parent_id)
VALUES
('Pantalons et shorts', 'filles-pantalons-shorts', (SELECT id FROM categories WHERE slug='enfants-filles'))
ON CONFLICT DO NOTHING;

INSERT INTO categories (name, slug, parent_id)
VALUES
('Jeans', 'filles-jeans', (SELECT id FROM categories WHERE slug='filles-pantalons-shorts')),
('Leggings', 'filles-leggings', (SELECT id FROM categories WHERE slug='filles-pantalons-shorts')),
('Salopettes', 'filles-salopettes', (SELECT id FROM categories WHERE slug='filles-pantalons-shorts')),
('Shorts et pantacourts', 'filles-shorts-pantacourts', (SELECT id FROM categories WHERE slug='filles-pantalons-shorts'))
ON CONFLICT DO NOTHING;

-- Sous-vêtements filles
INSERT INTO categories (name, slug, parent_id)
VALUES
('Sous-vêtements', 'filles-sous-vetements', (SELECT id FROM categories WHERE slug='enfants-filles'))
ON CONFLICT DO NOTHING;

INSERT INTO categories (name, slug, parent_id)
VALUES
('Chaussettes', 'filles-chaussettes', (SELECT id FROM categories WHERE slug='filles-sous-vetements')),
('Collants', 'filles-collants', (SELECT id FROM categories WHERE slug='filles-sous-vetements')),
('Culottes', 'filles-culottes', (SELECT id FROM categories WHERE slug='filles-sous-vetements')),
('Autre', 'filles-sous-vetements-autre', (SELECT id FROM categories WHERE slug='filles-sous-vetements'))
ON CONFLICT DO NOTHING;

-- Pyjamas
INSERT INTO categories (name, slug, parent_id)
VALUES
('Pyjamas', 'filles-pyjamas', (SELECT id FROM categories WHERE slug='enfants-filles'))
ON CONFLICT DO NOTHING;

-- Accessoires filles
INSERT INTO categories (name, slug, parent_id)
VALUES
('Accessoires', 'filles-accessoires', (SELECT id FROM categories WHERE slug='enfants-filles'))
ON CONFLICT DO NOTHING;

INSERT INTO categories (name, slug, parent_id)
VALUES
('Casquettes et chapeaux', 'filles-casquettes-chapeaux', (SELECT id FROM categories WHERE slug='filles-accessoires')),
('Gants', 'filles-gants', (SELECT id FROM categories WHERE slug='filles-accessoires')),
('Écharpes', 'filles-echarpes', (SELECT id FROM categories WHERE slug='filles-accessoires')),
('Accessoires cheveux', 'filles-accessoires-cheveux', (SELECT id FROM categories WHERE slug='filles-accessoires')),
('Ceintures', 'filles-ceintures', (SELECT id FROM categories WHERE slug='filles-accessoires')),
('Bijoux', 'filles-bijoux', (SELECT id FROM categories WHERE slug='filles-accessoires'))
ON CONFLICT DO NOTHING;

-- Sacs filles
INSERT INTO categories (name, slug, parent_id)
VALUES
('Sacs et sacs à dos', 'filles-sacs', (SELECT id FROM categories WHERE slug='enfants-filles'))
ON CONFLICT DO NOTHING;

INSERT INTO categories (name, slug, parent_id)
VALUES
('Sacs à main', 'filles-sacs-main', (SELECT id FROM categories WHERE slug='filles-sacs')),
('Sacs à dos', 'filles-sacs-dos', (SELECT id FROM categories WHERE slug='filles-sacs')),
('Sacs d’école', 'filles-sacs-ecole', (SELECT id FROM categories WHERE slug='filles-sacs'))
ON CONFLICT DO NOTHING;

-- Sports filles
INSERT INTO categories (name, slug, parent_id)
VALUES
('Sports', 'filles-sports', (SELECT id FROM categories WHERE slug='enfants-filles'))
ON CONFLICT DO NOTHING;

INSERT INTO categories (name, slug, parent_id)
VALUES
('Maillots de bain', 'filles-maillots-bain', (SELECT id FROM categories WHERE slug='filles-sports')),
('Tenues de sport', 'filles-tenues-sport', (SELECT id FROM categories WHERE slug='filles-sports')),
('Autres équipements sport', 'filles-autres-sport', (SELECT id FROM categories WHERE slug='filles-sports'))
ON CONFLICT DO NOTHING;

-- Déguisements filles
INSERT INTO categories (name, slug, parent_id)
VALUES
('Déguisements', 'filles-deguisements', (SELECT id FROM categories WHERE slug='enfants-filles'))
ON CONFLICT DO NOTHING;

INSERT INTO categories (name, slug, parent_id)
VALUES
('Princesses', 'filles-princesses', (SELECT id FROM categories WHERE slug='filles-deguisements')),
('Héros', 'filles-heros', (SELECT id FROM categories WHERE slug='filles-deguisements')),
('Animaux', 'filles-animaux', (SELECT id FROM categories WHERE slug='filles-deguisements')),
('Métiers', 'filles-metiers', (SELECT id FROM categories WHERE slug='filles-deguisements'))
ON CONFLICT DO NOTHING;

-- Autres vêtements filles
INSERT INTO categories (name, slug, parent_id)
VALUES
('Autres vêtements', 'filles-autres-vetements', (SELECT id FROM categories WHERE slug='enfants-filles'))
ON CONFLICT DO NOTHING;

-- =====================================================
-- GARÇONS
-- =====================================================

-- Bébé garçons
INSERT INTO categories (name, slug, parent_id)
VALUES
('Bébé garçons', 'garcons-bebe', (SELECT id FROM categories WHERE slug='enfants-garcons'))
ON CONFLICT DO NOTHING;

INSERT INTO categories (name, slug, parent_id)
VALUES
('Combinaisons', 'garcons-bebe-combinaisons', (SELECT id FROM categories WHERE slug='garcons-bebe')),
('Bodies', 'garcons-bebe-bodies', (SELECT id FROM categories WHERE slug='garcons-bebe')),
('Grenouillères', 'garcons-bebe-grenouilleres', (SELECT id FROM categories WHERE slug='garcons-bebe')),
('Ensembles', 'garcons-bebe-ensembles', (SELECT id FROM categories WHERE slug='garcons-bebe')),
('Autre', 'garcons-bebe-autre', (SELECT id FROM categories WHERE slug='garcons-bebe'))
ON CONFLICT DO NOTHING;

-- Chaussures garçons
INSERT INTO categories (name, slug, parent_id)
VALUES
('Chaussures', 'garcons-chaussures', (SELECT id FROM categories WHERE slug='enfants-garcons'))
ON CONFLICT DO NOTHING;

INSERT INTO categories (name, slug, parent_id)
VALUES
('Chaussures bébé', 'garcons-chaussures-bebe', (SELECT id FROM categories WHERE slug='garcons-chaussures')),
('Mocassins et chaussures bateau', 'garcons-mocassins-bateau', (SELECT id FROM categories WHERE slug='garcons-chaussures')),
('Bottes', 'garcons-bottes', (SELECT id FROM categories WHERE slug='garcons-chaussures')),
('Espadrilles', 'garcons-espadrilles', (SELECT id FROM categories WHERE slug='garcons-chaussures')),
('Sandales et tongs', 'garcons-sandales-tongs', (SELECT id FROM categories WHERE slug='garcons-chaussures')),
('Chaussures habillées', 'garcons-chaussures-habillees', (SELECT id FROM categories WHERE slug='garcons-chaussures')),
('Chaussons et pantoufles', 'garcons-chaussons-pantoufles', (SELECT id FROM categories WHERE slug='garcons-chaussures')),
('Chaussures de sport', 'garcons-chaussures-sport', (SELECT id FROM categories WHERE slug='garcons-chaussures')),
('Baskets', 'garcons-baskets', (SELECT id FROM categories WHERE slug='garcons-chaussures'))
ON CONFLICT DO NOTHING;

-- Chaussures de sport garçons (détails)
INSERT INTO categories (name, slug, parent_id)
VALUES
('Foot', 'garcons-foot', (SELECT id FROM categories WHERE slug='garcons-chaussures-sport')),
('Basket', 'garcons-basket', (SELECT id FROM categories WHERE slug='garcons-chaussures-sport')),
('Tennis', 'garcons-tennis', (SELECT id FROM categories WHERE slug='garcons-chaussures-sport')),
('Course', 'garcons-course', (SELECT id FROM categories WHERE slug='garcons-chaussures-sport')),
('Randonnée', 'garcons-randonnee', (SELECT id FROM categories WHERE slug='garcons-chaussures-sport'))
ON CONFLICT DO NOTHING;

-- Vêtements d’extérieur garçons
INSERT INTO categories (name, slug, parent_id)
VALUES
('Vêtements d’extérieur', 'garcons-exterieur', (SELECT id FROM categories WHERE slug='enfants-garcons'))
ON CONFLICT DO NOTHING;

INSERT INTO categories (name, slug, parent_id)
VALUES
('Manteaux', 'garcons-manteaux', (SELECT id FROM categories WHERE slug='garcons-exterieur')),
('Vestes', 'garcons-vestes', (SELECT id FROM categories WHERE slug='garcons-exterieur')),
('Vestes sans manches', 'garcons-vestes-sans-manches', (SELECT id FROM categories WHERE slug='garcons-exterieur'))
ON CONFLICT DO NOTHING;

-- Pulls et sweats garçons
INSERT INTO categories (name, slug, parent_id)
VALUES
('Pulls et sweats', 'garcons-pulls-sweats', (SELECT id FROM categories WHERE slug='enfants-garcons'))
ON CONFLICT DO NOTHING;

INSERT INTO categories (name, slug, parent_id)
VALUES
('Pulls', 'garcons-pulls', (SELECT id FROM categories WHERE slug='garcons-pulls-sweats')),
('Sweats', 'garcons-sweats', (SELECT id FROM categories WHERE slug='garcons-pulls-sweats')),
('Sweats à capuche', 'garcons-sweats-capuche', (SELECT id FROM categories WHERE slug='garcons-pulls-sweats'))
ON CONFLICT DO NOTHING;

-- Chemises et t-shirts garçons
INSERT INTO categories (name, slug, parent_id)
VALUES
('Chemises et t-shirts', 'garcons-chemises-tshirts', (SELECT id FROM categories WHERE slug='enfants-garcons'))
ON CONFLICT DO NOTHING;

INSERT INTO categories (name, slug, parent_id)
VALUES
('T-shirts', 'garcons-tshirts', (SELECT id FROM categories WHERE slug='garcons-chemises-tshirts')),
('Polos', 'garcons-polos', (SELECT id FROM categories WHERE slug='garcons-chemises-tshirts')),
('Chemises', 'garcons-chemises', (SELECT id FROM categories WHERE slug='garcons-chemises-tshirts')),
('Manches courtes', 'garcons-manches-courtes', (SELECT id FROM categories WHERE slug='garcons-chemises-tshirts')),
('Manches longues', 'garcons-manches-longues', (SELECT id FROM categories WHERE slug='garcons-chemises-tshirts')),
('Sans manches', 'garcons-sans-manches', (SELECT id FROM categories WHERE slug='garcons-chemises-tshirts'))
ON CONFLICT DO NOTHING;

-- Pantalons et shorts garçons
INSERT INTO categories (name, slug, parent_id)
VALUES
('Pantalons et shorts', 'garcons-pantalons-shorts', (SELECT id FROM categories WHERE slug='enfants-garcons'))
ON CONFLICT DO NOTHING;

INSERT INTO categories (name, slug, parent_id)
VALUES
('Jeans', 'garcons-jeans', (SELECT id FROM categories WHERE slug='garcons-pantalons-shorts')),
('Pantalons', 'garcons-pantalons', (SELECT id FROM categories WHERE slug='garcons-pantalons-shorts')),
('Salopettes', 'garcons-salopettes', (SELECT id FROM categories WHERE slug='garcons-pantalons-shorts')),
('Shorts et pantacourts', 'garcons-shorts-pantacourts', (SELECT id FROM categories WHERE slug='garcons-pantalons-shorts'))
ON CONFLICT DO NOTHING;

-- Sous-vêtements garçons
INSERT INTO categories (name, slug, parent_id)
VALUES
('Sous-vêtements', 'garcons-sous-vetements', (SELECT id FROM categories WHERE slug='enfants-garcons'))
ON CONFLICT DO NOTHING;

INSERT INTO categories (name, slug, parent_id)
VALUES
('Chaussettes', 'garcons-chaussettes', (SELECT id FROM categories WHERE slug='garcons-sous-vetements')),
('Collants', 'garcons-collants', (SELECT id FROM categories WHERE slug='garcons-sous-vetements')),
('Boxers et caleçons', 'garcons-boxers-calcons', (SELECT id FROM categories WHERE slug='garcons-sous-vetements')),
('Autre', 'garcons-sous-vetements-autre', (SELECT id FROM categories WHERE slug='garcons-sous-vetements'))
ON CONFLICT DO NOTHING;

-- Pyjamas garçons
INSERT INTO categories (name, slug, parent_id)
VALUES
('Pyjamas', 'garcons-pyjamas', (SELECT id FROM categories WHERE slug='enfants-garcons'))
ON CONFLICT DO NOTHING;

INSERT INTO categories (name, slug, parent_id)
VALUES
('Grenouillères', 'garcons-pyjamas-grenouilleres', (SELECT id FROM categories WHERE slug='garcons-pyjamas')),
('Robes de chambre', 'garcons-robes-chambre', (SELECT id FROM categories WHERE slug='garcons-pyjamas'))
ON CONFLICT DO NOTHING;

-- Accessoires garçons
INSERT INTO categories (name, slug, parent_id)
VALUES
('Accessoires', 'garcons-accessoires', (SELECT id FROM categories WHERE slug='enfants-garcons'))
ON CONFLICT DO NOTHING;

INSERT INTO categories (name, slug, parent_id)
VALUES
('Casquettes et chapeaux', 'garcons-casquettes-chapeaux', (SELECT id FROM categories WHERE slug='garcons-accessoires')),
('Gants', 'garcons-gants', (SELECT id FROM categories WHERE slug='garcons-accessoires')),
('Écharpes', 'garcons-echarpes', (SELECT id FROM categories WHERE slug='garcons-accessoires')),
('Ceintures', 'garcons-ceintures', (SELECT id FROM categories WHERE slug='garcons-accessoires'))
ON CONFLICT DO NOTHING;

-- Sports garçons
INSERT INTO categories (name, slug, parent_id)
VALUES
('Sports', 'garcons-sports', (SELECT id FROM categories WHERE slug='enfants-garcons'))
ON CONFLICT DO NOTHING;

INSERT INTO categories (name, slug, parent_id)
VALUES
('Maillots', 'garcons-maillots', (SELECT id FROM categories WHERE slug='garcons-sports')),
('Tenues de sport', 'garcons-tenues-sport', (SELECT id FROM categories WHERE slug='garcons-sports'))
ON CONFLICT DO NOTHING;

-- Autres vêtements garçons
INSERT INTO categories (name, slug, parent_id)
VALUES
('Autres vêtements', 'garcons-autres-vetements', (SELECT id FROM categories WHERE slug='enfants-garcons'))
ON CONFLICT DO NOTHING;
