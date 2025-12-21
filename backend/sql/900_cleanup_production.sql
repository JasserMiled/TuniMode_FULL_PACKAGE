BEGIN;

DELETE FROM listing_images li
WHERE NOT EXISTS (
    SELECT 1 FROM listings l WHERE l.id = li.listing_id
);

UPDATE orders
SET reference = CONCAT('ORD-', id)
WHERE reference IS NULL;

DELETE FROM reviews
WHERE client_id IS NULL AND seller_id IS NULL;

COMMIT;
