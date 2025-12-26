const db = require("../db");
const cache = require("../utils/cache");

const LISTING_META_TTL_MS = 5 * 60 * 1000;

const buildMetaKey = (listingId) => `listing_meta:${listingId}`;

/**
 * Fetch listing presentation metadata (seller name, category name, images)
 * with a shared in-memory cache to avoid repeating the joins and aggregations.
 *
 * @param {number[]} listingIds
 * @returns {Promise<Record<number, { seller_name?: string, category_name?: string, images?: any[], listing_variants?: any[] }>>}
 */
const getListingMetaByIds = async (listingIds = []) => {
  const uniqueIds = Array.from(
    new Set(
      (listingIds || [])
        .map((id) => Number(id))
        .filter((id) => Number.isInteger(id) && id > 0)
    )
  );

  if (!uniqueIds.length) {
    return {};
  }

  const metaMap = {};
  const missing = [];

  uniqueIds.forEach((id) => {
    const cached = cache.get(buildMetaKey(id));
    if (cached) {
      metaMap[id] = cached;
    } else {
      missing.push(id);
    }
  });

  if (missing.length) {
    const { rows } = await db.query(
      `
      SELECT
        l.id,
        COALESCE(s.shop_name, CONCAT_WS(' ', u.first_name, u.last_name)) AS seller_name,
        c.name AS category_name,
        COALESCE(
          (
            SELECT json_agg(
              json_build_object('id', li.id, 'url', li.url, 'sort_order', li.sort_order)
              ORDER BY li.sort_order
            )
            FROM listing_images li
            WHERE li.listing_id = l.id
          ),
          '[]'::json
        ) AS images,
        COALESCE(
          (
            SELECT json_agg(
              json_build_object(
                'id',
                lv.id,
                'sku',
                lv.sku,
                'color',
                lv.color,
                'size',
                lv.size,
                'price',
                lv.price,
                'status',
                lv.status
              )
              ORDER BY lv.id
            )
            FROM listing_variants lv
            WHERE lv.listing_id = l.id
          ),
          '[]'::json
        ) AS listing_variants
      FROM listings l
      JOIN users u ON u.id = l.seller_id
      LEFT JOIN sellers s ON s.user_id = u.id
      LEFT JOIN categories c ON l.category_id = c.id
      WHERE l.id = ANY($1)
      `,
      [missing]
    );

    rows.forEach((row) => {
      const meta = {
        seller_name: row.seller_name,
        category_name: row.category_name,
        images: row.images || [],
        listing_variants: row.listing_variants || [],
      };
      cache.set(buildMetaKey(row.id), meta, LISTING_META_TTL_MS);
      metaMap[row.id] = meta;
    });
  }

  return metaMap;
};

const invalidateListingMeta = (listingId) => {
  const id = Number(listingId);
  if (Number.isInteger(id) && id > 0) {
    cache.delete(buildMetaKey(id));
  }
};

const mergeListingsWithMeta = async (listings = []) => {
  const metaMap = await getListingMetaByIds(listings.map((l) => l.id));
  return listings.map((listing) => {
    const meta = metaMap[listing.id] || {};
    return {
      ...listing,
      seller_name: meta.seller_name,
      category_name: meta.category_name,
      images: meta.images ?? [],
      listing_variants: meta.listing_variants ?? [],
    };
  });
};

module.exports = {
  getListingMetaByIds,
  mergeListingsWithMeta,
  invalidateListingMeta,
};
