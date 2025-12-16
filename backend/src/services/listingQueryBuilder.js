function buildListingsQuery({
  sellerId,
  status = "active",
  favoritesUserId,
  publicOnly = true,
  limit = 15,
  offset = 0,
}) {
  const conditions = [];
  const params = [];
  let idx = 1;

  if (publicOnly) {
    conditions.push(`l.status = 'active'`);
  } else if (status) {
    conditions.push(`l.status = $${idx}`);
    params.push(status);
    idx++;
  }

  if (sellerId) {
    conditions.push(`l.seller_id = $${idx}`);
    params.push(sellerId);
    idx++;
  }

  if (favoritesUserId) {
    conditions.push(`
      EXISTS (
        SELECT 1 FROM favorites_listings fl
        WHERE fl.listing_id = l.id AND fl.user_id = $${idx}
      )
    `);
    params.push(favoritesUserId);
    idx++;
  }

  params.push(limit, offset);

  return {
    sql: `
      SELECT l.*
      FROM listings l
      WHERE ${conditions.join(" AND ")}
      ORDER BY l.created_at DESC
      LIMIT $${idx} OFFSET $${idx + 1}
    `,
    params,
  };
}

module.exports = { buildListingsQuery };
