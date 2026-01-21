const db = require("../db");
const { notifyBuyer, notifySeller, resolveListingTitle } = require("./emailService");

const fetchEmailsByUserIds = async (userIds) => {
  const normalizedIds = Array.from(
    new Set((userIds || []).map((id) => Number(id)).filter(Number.isFinite))
  );
  if (normalizedIds.length === 0) {
    return new Map();
  }

  const { rows } = await db.query(
    `
    SELECT id, email
    FROM users
    WHERE id = ANY($1)
    `,
    [normalizedIds]
  );

  return new Map(rows.map((row) => [Number(row.id), row.email]));
};

const sendOrderCreationNotifications = async ({
  buyerId,
  buyerEmail,
  sellerOrders,
}) => {
  const orders = Array.isArray(sellerOrders) ? sellerOrders : [];
  if (orders.length === 0) return;

  const sellerIds = orders.map((order) => order.seller_user_id);
  const sellerEmailMap = await fetchEmailsByUserIds(sellerIds);

  let resolvedBuyerEmail = buyerEmail;
  if (!resolvedBuyerEmail && Number.isFinite(Number(buyerId))) {
    const buyerEmailMap = await fetchEmailsByUserIds([buyerId]);
    resolvedBuyerEmail = buyerEmailMap.get(Number(buyerId));
  }

  const notifications = [];
  for (const order of orders) {
    const listingTitle = resolveListingTitle(order.items);
    if (resolvedBuyerEmail) {
      notifications.push(
        notifyBuyer(order, listingTitle, resolvedBuyerEmail)
      );
    }

    const sellerEmail = sellerEmailMap.get(Number(order.seller_user_id));
    if (sellerEmail) {
      notifications.push(notifySeller(order, listingTitle, sellerEmail));
    }
  }

  await Promise.all(notifications);
};

module.exports = {
  sendOrderCreationNotifications,
};
