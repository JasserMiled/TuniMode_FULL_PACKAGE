SELECT COUNT(*) AS orphan_images
FROM listing_images li
LEFT JOIN listings l ON l.id = li.listing_id
WHERE l.id IS NULL;

SELECT COUNT(*) AS orders_without_reference
FROM orders WHERE reference IS NULL;

SELECT COUNT(*) AS invalid_reviews
FROM reviews
WHERE client_id IS NULL AND seller_id IS NULL;
