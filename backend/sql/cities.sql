-- ============================
-- Country (Level 0)
-- ============================

INSERT INTO cities (name, slug, parent_id)
SELECT 'Tunisie', 'tunisie', NULL
WHERE NOT EXISTS (
    SELECT 1 FROM cities WHERE slug = 'tunisie'
);

-- ============================
-- Governorates (Level 1)
-- ============================

INSERT INTO cities (name, slug, parent_id)
SELECT 'Tunis', 'tunis', (SELECT id FROM cities WHERE slug='tunisie')
WHERE NOT EXISTS (SELECT 1 FROM cities WHERE slug='tunis');

INSERT INTO cities (name, slug, parent_id)
SELECT 'Ariana', 'ariana', (SELECT id FROM cities WHERE slug='tunisie')
WHERE NOT EXISTS (SELECT 1 FROM cities WHERE slug='ariana');

INSERT INTO cities (name, slug, parent_id)
SELECT 'Ben Arous', 'ben-arous', (SELECT id FROM cities WHERE slug='tunisie')
WHERE NOT EXISTS (SELECT 1 FROM cities WHERE slug='ben-arous');

INSERT INTO cities (name, slug, parent_id)
SELECT 'Manouba', 'manouba', (SELECT id FROM cities WHERE slug='tunisie')
WHERE NOT EXISTS (SELECT 1 FROM cities WHERE slug='manouba');

INSERT INTO cities (name, slug, parent_id)
SELECT 'Nabeul', 'nabeul', (SELECT id FROM cities WHERE slug='tunisie')
WHERE NOT EXISTS (SELECT 1 FROM cities WHERE slug='nabeul');

INSERT INTO cities (name, slug, parent_id)
SELECT 'Zaghouan', 'zaghouan', (SELECT id FROM cities WHERE slug='tunisie')
WHERE NOT EXISTS (SELECT 1 FROM cities WHERE slug='zaghouan');

INSERT INTO cities (name, slug, parent_id)
SELECT 'Bizerte', 'bizerte', (SELECT id FROM cities WHERE slug='tunisie')
WHERE NOT EXISTS (SELECT 1 FROM cities WHERE slug='bizerte');

INSERT INTO cities (name, slug, parent_id)
SELECT 'Béja', 'beja', (SELECT id FROM cities WHERE slug='tunisie')
WHERE NOT EXISTS (SELECT 1 FROM cities WHERE slug='beja');

INSERT INTO cities (name, slug, parent_id)
SELECT 'Jendouba', 'jendouba', (SELECT id FROM cities WHERE slug='tunisie')
WHERE NOT EXISTS (SELECT 1 FROM cities WHERE slug='jendouba');

INSERT INTO cities (name, slug, parent_id)
SELECT 'Kef', 'kef', (SELECT id FROM cities WHERE slug='tunisie')
WHERE NOT EXISTS (SELECT 1 FROM cities WHERE slug='kef');

INSERT INTO cities (name, slug, parent_id)
SELECT 'Siliana', 'siliana', (SELECT id FROM cities WHERE slug='tunisie')
WHERE NOT EXISTS (SELECT 1 FROM cities WHERE slug='siliana');

INSERT INTO cities (name, slug, parent_id)
SELECT 'Sousse', 'sousse', (SELECT id FROM cities WHERE slug='tunisie')
WHERE NOT EXISTS (SELECT 1 FROM cities WHERE slug='sousse');

INSERT INTO cities (name, slug, parent_id)
SELECT 'Monastir', 'monastir', (SELECT id FROM cities WHERE slug='tunisie')
WHERE NOT EXISTS (SELECT 1 FROM cities WHERE slug='monastir');

INSERT INTO cities (name, slug, parent_id)
SELECT 'Mahdia', 'mahdia', (SELECT id FROM cities WHERE slug='tunisie')
WHERE NOT EXISTS (SELECT 1 FROM cities WHERE slug='mahdia');

INSERT INTO cities (name, slug, parent_id)
SELECT 'Sfax', 'sfax', (SELECT id FROM cities WHERE slug='tunisie')
WHERE NOT EXISTS (SELECT 1 FROM cities WHERE slug='sfax');

INSERT INTO cities (name, slug, parent_id)
SELECT 'Kairouan', 'kairouan', (SELECT id FROM cities WHERE slug='tunisie')
WHERE NOT EXISTS (SELECT 1 FROM cities WHERE slug='kairouan');

INSERT INTO cities (name, slug, parent_id)
SELECT 'Kasserine', 'kasserine', (SELECT id FROM cities WHERE slug='tunisie')
WHERE NOT EXISTS (SELECT 1 FROM cities WHERE slug='kasserine');

INSERT INTO cities (name, slug, parent_id)
SELECT 'Sidi Bouzid', 'sidi-bouzid', (SELECT id FROM cities WHERE slug='tunisie')
WHERE NOT EXISTS (SELECT 1 FROM cities WHERE slug='sidi-bouzid');

INSERT INTO cities (name, slug, parent_id)
SELECT 'Gabès', 'gabes', (SELECT id FROM cities WHERE slug='tunisie')
WHERE NOT EXISTS (SELECT 1 FROM cities WHERE slug='gabes');

INSERT INTO cities (name, slug, parent_id)
SELECT 'Médenine', 'medenine', (SELECT id FROM cities WHERE slug='tunisie')
WHERE NOT EXISTS (SELECT 1 FROM cities WHERE slug='medenine');

INSERT INTO cities (name, slug, parent_id)
SELECT 'Tataouine', 'tataouine', (SELECT id FROM cities WHERE slug='tunisie')
WHERE NOT EXISTS (SELECT 1 FROM cities WHERE slug='tataouine');

INSERT INTO cities (name, slug, parent_id)
SELECT 'Gafsa', 'gafsa', (SELECT id FROM cities WHERE slug='tunisie')
WHERE NOT EXISTS (SELECT 1 FROM cities WHERE slug='gafsa');

INSERT INTO cities (name, slug, parent_id)
SELECT 'Tozeur', 'tozeur', (SELECT id FROM cities WHERE slug='tunisie')
WHERE NOT EXISTS (SELECT 1 FROM cities WHERE slug='tozeur');

INSERT INTO cities (name, slug, parent_id)
SELECT 'Kebili', 'kebili', (SELECT id FROM cities WHERE slug='tunisie')
WHERE NOT EXISTS (SELECT 1 FROM cities WHERE slug='kebili');

-- ============================
-- Cities (Level 2)
-- ============================

-- Tunis
INSERT INTO cities (name, slug, parent_id)
SELECT 'Carthage', 'carthage', (SELECT id FROM cities WHERE slug='tunis')
WHERE NOT EXISTS (SELECT 1 FROM cities WHERE slug='carthage');

INSERT INTO cities (name, slug, parent_id)
SELECT 'La Marsa', 'la-marsa', (SELECT id FROM cities WHERE slug='tunis')
WHERE NOT EXISTS (SELECT 1 FROM cities WHERE slug='la-marsa');

INSERT INTO cities (name, slug, parent_id)
SELECT 'Le Bardo', 'le-bardo', (SELECT id FROM cities WHERE slug='tunis')
WHERE NOT EXISTS (SELECT 1 FROM cities WHERE slug='le-bardo');

INSERT INTO cities (name, slug, parent_id)
SELECT 'La Goulette', 'la-goulette', (SELECT id FROM cities WHERE slug='tunis')
WHERE NOT EXISTS (SELECT 1 FROM cities WHERE slug='la-goulette');

-- Ariana
INSERT INTO cities (name, slug, parent_id)
SELECT 'Ariana Ville', 'ariana-ville', (SELECT id FROM cities WHERE slug='ariana')
WHERE NOT EXISTS (SELECT 1 FROM cities WHERE slug='ariana-ville');

INSERT INTO cities (name, slug, parent_id)
SELECT 'La Soukra', 'la-soukra', (SELECT id FROM cities WHERE slug='ariana')
WHERE NOT EXISTS (SELECT 1 FROM cities WHERE slug='la-soukra');

INSERT INTO cities (name, slug, parent_id)
SELECT 'Raoued', 'raoued', (SELECT id FROM cities WHERE slug='ariana')
WHERE NOT EXISTS (SELECT 1 FROM cities WHERE slug='raoued');

-- Ben Arous
INSERT INTO cities (name, slug, parent_id)
SELECT 'Ben Arous', 'ben-arous-city', (SELECT id FROM cities WHERE slug='ben-arous')
WHERE NOT EXISTS (SELECT 1 FROM cities WHERE slug='ben-arous-city');

INSERT INTO cities (name, slug, parent_id)
SELECT 'Radès', 'rades', (SELECT id FROM cities WHERE slug='ben-arous')
WHERE NOT EXISTS (SELECT 1 FROM cities WHERE slug='rades');

INSERT INTO cities (name, slug, parent_id)
SELECT 'Hammam Lif', 'hammam-lif', (SELECT id FROM cities WHERE slug='ben-arous')
WHERE NOT EXISTS (SELECT 1 FROM cities WHERE slug='hammam-lif');

-- Nabeul
INSERT INTO cities (name, slug, parent_id)
SELECT 'Nabeul', 'nabeul-city', (SELECT id FROM cities WHERE slug='nabeul')
WHERE NOT EXISTS (SELECT 1 FROM cities WHERE slug='nabeul-city');

INSERT INTO cities (name, slug, parent_id)
SELECT 'Hammamet', 'hammamet', (SELECT id FROM cities WHERE slug='nabeul')
WHERE NOT EXISTS (SELECT 1 FROM cities WHERE slug='hammamet');

INSERT INTO cities (name, slug, parent_id)
SELECT 'Korba', 'korba', (SELECT id FROM cities WHERE slug='nabeul')
WHERE NOT EXISTS (SELECT 1 FROM cities WHERE slug='korba');

-- Sousse
INSERT INTO cities (name, slug, parent_id)
SELECT 'Sousse Ville', 'sousse-ville', (SELECT id FROM cities WHERE slug='sousse')
WHERE NOT EXISTS (SELECT 1 FROM cities WHERE slug='sousse-ville');

INSERT INTO cities (name, slug, parent_id)
SELECT 'Msaken', 'msaken', (SELECT id FROM cities WHERE slug='sousse')
WHERE NOT EXISTS (SELECT 1 FROM cities WHERE slug='msaken');

INSERT INTO cities (name, slug, parent_id)
SELECT 'Hammam Sousse', 'hammam-sousse', (SELECT id FROM cities WHERE slug='sousse')
WHERE NOT EXISTS (SELECT 1 FROM cities WHERE slug='hammam-sousse');

-- Monastir
INSERT INTO cities (name, slug, parent_id)
SELECT 'Monastir', 'monastir-city', (SELECT id FROM cities WHERE slug='monastir')
WHERE NOT EXISTS (SELECT 1 FROM cities WHERE slug='monastir-city');

INSERT INTO cities (name, slug, parent_id)
SELECT 'Ksar Hellal', 'ksar-hellal', (SELECT id FROM cities WHERE slug='monastir')
WHERE NOT EXISTS (SELECT 1 FROM cities WHERE slug='ksar-hellal');

INSERT INTO cities (name, slug, parent_id)
SELECT 'Jemmal', 'jemmal', (SELECT id FROM cities WHERE slug='monastir')
WHERE NOT EXISTS (SELECT 1 FROM cities WHERE slug='jemmal');

-- Sfax
INSERT INTO cities (name, slug, parent_id)
SELECT 'Sfax Ville', 'sfax-ville', (SELECT id FROM cities WHERE slug='sfax')
WHERE NOT EXISTS (SELECT 1 FROM cities WHERE slug='sfax-ville');

INSERT INTO cities (name, slug, parent_id)
SELECT 'Sakiet Ezzit', 'sakiet-ezzit', (SELECT id FROM cities WHERE slug='sfax')
WHERE NOT EXISTS (SELECT 1 FROM cities WHERE slug='sakiet-ezzit');

INSERT INTO cities (name, slug, parent_id)
SELECT 'Thyna', 'thyna', (SELECT id FROM cities WHERE slug='sfax')
WHERE NOT EXISTS (SELECT 1 FROM cities WHERE slug='thyna');

-- Gabès
INSERT INTO cities (name, slug, parent_id)
SELECT 'Gabès Ville', 'gabes-ville', (SELECT id FROM cities WHERE slug='gabes')
WHERE NOT EXISTS (SELECT 1 FROM cities WHERE slug='gabes-ville');

INSERT INTO cities (name, slug, parent_id)
SELECT 'El Hamma', 'el-hamma', (SELECT id FROM cities WHERE slug='gabes')
WHERE NOT EXISTS (SELECT 1 FROM cities WHERE slug='el-hamma');

-- Médenine
INSERT INTO cities (name, slug, parent_id)
SELECT 'Médenine', 'medenine-city', (SELECT id FROM cities WHERE slug='medenine')
WHERE NOT EXISTS (SELECT 1 FROM cities WHERE slug='medenine-city');

INSERT INTO cities (name, slug, parent_id)
SELECT 'Djerba', 'djerba', (SELECT id FROM cities WHERE slug='medenine')
WHERE NOT EXISTS (SELECT 1 FROM cities WHERE slug='djerba');

INSERT INTO cities (name, slug, parent_id)
SELECT 'Zarzis', 'zarzis', (SELECT id FROM cities WHERE slug='medenine')
WHERE NOT EXISTS (SELECT 1 FROM cities WHERE slug='zarzis');
