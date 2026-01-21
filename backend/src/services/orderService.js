const db = require("../db");
const {
  notifyBuyerStatusUpdate,
  notifySellerStatusUpdate,
  resolveListingTitle,
} = require("./emailService");

/**
 * Normalisation des statuts (gestion des accents et variantes)
 */
const STATUS_ALIASES = {
  delivered: "delivred",
  delivred: "delivred",
  livré: "delivred",
  livree: "delivred",
  livrée: "delivred",
  reçu: "received",
  recu: "received",
  annulée: "cancelled",
  annulee: "cancelled",
  refusée: "refused",
  refusee: "refused",
};

const ALLOWED_STATUSES = new Set([
  "pending",
  "confirmed",
  "shipped",
  "delivred",
  "ready_for_pickup",
  "picked_up",
  "received",
  "returned",
  "completed",
  "cancelled",
  "refused",
]);

const TERMINAL_STATUSES = new Set([
  "cancelled",
  "completed",
  "returned",
  "refused",
]);

/**
 * Transitions autorisées par rôle
 */
const TRANSITIONS = {
  buyer: {
    pending: ["cancelled"],
    shipped: ["received", "returned"],
    delivred: ["received", "returned"],
  },
  seller: {
    pending: ["confirmed", "refused"],
    confirmed: ["cancelled", "ready_for_pickup", "shipped"],
    ready_for_pickup: ["cancelled", "picked_up"],
    picked_up: ["completed"],
    shipped: ["delivred", "returned"],
    delivred: ["completed", "returned"],
    received: ["completed", "returned"],
  },
};

/**
 * Utils
 */
const normalizeStatus = (status) => {
  const raw = String(status || "").toLowerCase();
  const normalized = STATUS_ALIASES[raw] || raw;

  if (!ALLOWED_STATUSES.has(normalized)) {
    const error = new Error("Statut invalide");
    error.status = 400;
    throw error;
  }

  return normalized;
};

const normalizeRole = (role) => {
  const normalized = String(role || "").toLowerCase();
  return normalized === "client" ? "buyer" : normalized;
};

const ensureParticipant = ({ order, role, userId }) => {
  const normalizedUserId = Number(userId);
  const normalizedClientId = Number(order.client_user_id);
  const normalizedSellerId = Number(order.seller_user_id);

  if (
    role === "buyer" &&
    (!Number.isFinite(normalizedClientId) ||
      !Number.isFinite(normalizedUserId) ||
      normalizedClientId !== normalizedUserId)
  ) {
    const error = new Error("Accès refusé");
    error.status = 403;
    throw error;
  }

  if (
    role === "seller" &&
    (!Number.isFinite(normalizedSellerId) ||
      !Number.isFinite(normalizedUserId) ||
      normalizedSellerId !== normalizedUserId)
  ) {
    const error = new Error("Accès refusé");
    error.status = 403;
    throw error;
  }
};

const assertTransitionAllowed = ({ currentStatus, nextStatus, role }) => {
  if (TERMINAL_STATUSES.has(currentStatus)) {
    const error = new Error("La commande est dans un état final");
    error.status = 403;
    throw error;
  }

  const allowedNextStatuses = TRANSITIONS[role]?.[currentStatus] || [];
  if (!allowedNextStatuses.includes(nextStatus)) {
    const error = new Error("Transition non autorisée");
    error.status = 403;
    throw error;
  }
};

/**
 * Service principal : mise à jour du statut d'une commande
 */
const updateOrderStatus = async ({ orderId, nextStatus, role, userId }) => {
  const normalizedRole = normalizeRole(role);
  if (!["buyer", "seller"].includes(normalizedRole)) {
    const error = new Error("Accès refusé");
    error.status = 403;
    throw error;
  }

  const normalizedNextStatus = normalizeStatus(nextStatus);

  // 🔹 1. Charger la commande existante
  const { rows: orderRows } = await db.query(
    `
    SELECT so.id,
           so.status,
           so.seller_user_id,
           o.client_user_id
    FROM seller_orders so
    JOIN orders o ON o.id = so.order_id
    WHERE so.id = $1
    `,
    [orderId]
  );

  const order = orderRows[0];

  if (!order) {
    const error = new Error("Commande introuvable");
    error.status = 404;
    throw error;
  }

  ensureParticipant({
    order,
    role: normalizedRole,
    userId,
  });

  const currentStatus = normalizeStatus(order.status);

  assertTransitionAllowed({
    currentStatus,
    nextStatus: normalizedNextStatus,
    role: normalizedRole,
  });

  // 🔹 2. Mise à jour du statut
  await db.query(
    `
    UPDATE seller_orders
    SET status = $1,
        updated_at = NOW()
    WHERE id = $2
    `,
    [normalizedNextStatus, orderId]
  );

  // 🔹 3. Récupérer la commande complète mise à jour
  const { rows: detailedOrderRows } = await db.query(
    `
    SELECT so.id,
           so.order_id,
           so.seller_user_id AS seller_id,
           o.client_user_id AS client_id,
           o.reference AS order_reference,
           so.reference AS seller_order_reference,
           so.order_type,
           so.shipping_price,
           so.subtotal_products,
           so.total_amount,
           so.status,
           so.reception_mode,
           so.shipping_address,
           so.phone,
           o.created_at,
           seller_user.email AS seller_email,
           client_user.email AS buyer_email,
           json_agg(
             json_build_object(
               'variant_id', oi.variant_id,
               'listing_id', l.id,
               'listing_title', COALESCE(l.title, 'Annonce supprimée'),
               'listing_reference_code', l.reference_code,
               'quantity', oi.quantity,
               'unit_price', oi.unit_price,
               'total_price', oi.total_price,
               'color',
                 CASE
                   WHEN c.id IS NULL THEN NULL
                   ELSE json_build_object(
                     'id', c.id,
                     'name', c.name,
                     'hex_code', c.hex_code
                   )
                 END,
               'size', lv.size
             )
             ORDER BY oi.id
           ) AS items
    FROM seller_orders so
    JOIN orders o ON o.id = so.order_id
    JOIN order_items oi ON oi.seller_order_id = so.id
    JOIN listing_variants lv ON lv.id = oi.variant_id
    JOIN listings l ON l.id = lv.listing_id
    LEFT JOIN users seller_user ON seller_user.id = so.seller_user_id
    LEFT JOIN users client_user ON client_user.id = o.client_user_id
    LEFT JOIN colors c ON c.id = lv.color_id
    WHERE so.id = $1
    GROUP BY so.id, o.id, seller_user.email, client_user.email
    `,
    [orderId]
  );

  const updatedOrder = detailedOrderRows[0];
  if (updatedOrder) {
    const listingTitle = resolveListingTitle(updatedOrder.items);
    const notifications = [];
    if (updatedOrder.buyer_email) {
      notifications.push(
        notifyBuyerStatusUpdate(
          updatedOrder,
          listingTitle,
          updatedOrder.buyer_email
        )
      );
    }
    if (updatedOrder.seller_email) {
      notifications.push(
        notifySellerStatusUpdate(
          updatedOrder,
          listingTitle,
          updatedOrder.seller_email
        )
      );
    }
    if (notifications.length) {
      try {
        await Promise.all(notifications);
      } catch (notifyError) {
        console.error("Order status email failed", notifyError);
      }
    }
  }

  return updatedOrder;
};

module.exports = {
  updateOrderStatus,
};
