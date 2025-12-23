-- Seed reference data (PostgreSQL 15+)

INSERT INTO offer_statuses (code, description, is_terminal) VALUES
  ('pending', 'Offer submitted by buyer; awaiting seller action', FALSE),
  ('countered', 'Seller proposed a counter-offer', FALSE),
  ('accepted', 'Offer accepted by seller', FALSE),
  ('rejected', 'Offer rejected by seller', TRUE),
  ('expired', 'Offer expired without action', TRUE),
  ('withdrawn', 'Buyer withdrew the offer', TRUE)
ON CONFLICT (code) DO NOTHING;

INSERT INTO order_statuses (code, description, is_terminal) VALUES
  ('pending', 'Order created; awaiting confirmation', FALSE),
  ('confirmed', 'Order confirmed by seller', FALSE),
  ('ready_for_pickup', 'Order ready for pickup', FALSE),
  ('shipped', 'Order shipped to buyer', FALSE),
  ('delivered', 'Order delivered to buyer', FALSE),
  ('received', 'Buyer confirmed receipt', FALSE),
  ('completed', 'Order completed successfully', TRUE),
  ('cancelled', 'Order cancelled', TRUE),
  ('failed', 'Order failed during processing', TRUE)
ON CONFLICT (code) DO NOTHING;

INSERT INTO vendors (name, contact_email, support_phone) VALUES
  ('Tunimode', 'support@tunimode.example', '+216-000-000'),
  ('StylePartners', 'contact@stylepartners.example', '+216-111-111')
ON CONFLICT (name) DO NOTHING;

INSERT INTO vendor_cards (vendor_id, card_code, display_name, perks) VALUES
  ((SELECT id FROM vendors WHERE name = 'Tunimode'), 'TM-PREMIUM', 'Tunimode Premium', 'Early access; Fee discounts'),
  ((SELECT id FROM vendors WHERE name = 'StylePartners'), 'SP-PLUS', 'Style Partners Plus', 'Featured placement; Support SLA')
ON CONFLICT (card_code) DO NOTHING;

INSERT INTO pages (slug, title, body, is_published) VALUES
  ('terms-of-service', 'Terms of Service', 'Terms content goes here.', TRUE),
  ('privacy-policy', 'Privacy Policy', 'Privacy content goes here.', TRUE),
  ('about', 'About Us', 'About content goes here.', TRUE)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO project_configs (key, value, description) VALUES
  ('default_currency', 'TND', 'Default currency for prices'),
  ('min_offer_discount_pct', '5', 'Minimum allowed discount percentage relative to list price'),
  ('max_offer_expiry_days', '7', 'Default expiration in days for offers')
ON CONFLICT (key) DO NOTHING;
