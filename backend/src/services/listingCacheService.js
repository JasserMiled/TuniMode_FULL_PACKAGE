const db = require("../db");
const cache = require("../utils/cache");
const { getAvailableColors } = require("./colorService");

const LISTING_META_TTL_MS = 5 * 60 * 1000;

const buildMetaKey = (listingId) => `listing_meta:${listingId}`;

/**
 * Fetch listing presentation metadata (seller name, category name, images)
 * with a shared in-memory cache to avoid repeating the joins and aggregations.
 *
 * @param {number[]} listingIds
 * @returns {Promise<Record<number, { seller_name?: string, category_name?: string, images?: any[] }>>}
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
        ) AS images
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
  const availableColors = await getAvailableColors();
  const colorsById = new Map(
    availableColors.map((color) => [Number(color.id), color])
  );

  return listings.map((listing) => {
    const meta = metaMap[listing.id] || {};
    const colorIds = Array.isArray(listing.colors) ? listing.colors : [];
    const colors = colorIds
      .map((colorId) => colorsById.get(Number(colorId)))
      .filter(Boolean);

    return {
      ...listing,
      colors,
      seller_name: meta.seller_name,
      category_name: meta.category_name,
      images: meta.images ?? [],
    };
  });
};

module.exports = {
  getListingMetaByIds,
  mergeListingsWithMeta,
  invalidateListingMeta,
};
