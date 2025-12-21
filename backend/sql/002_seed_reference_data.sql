INSERT INTO colors (name, hex_code) VALUES
('Noir','#000000'),('Blanc','#FFFFFF'),('Gris','#808080'),
('Rouge','#FF0000'),('Bleu','#0000FF')
ON CONFLICT DO NOTHING;

INSERT INTO sizes (label) VALUES
('XS'),('S'),('M'),('L'),('XL')
ON CONFLICT DO NOTHING;
