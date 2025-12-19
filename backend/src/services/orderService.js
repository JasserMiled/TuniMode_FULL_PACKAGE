const db = require("../db");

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
};

const ALLOWED_STATUSES = new Set([
  "pending",
  "confirmed",
  "shipped",
  "delivred",
  "ready_for_pickup",
  "picked_up",
  "received",
  "reception_refused",
  "completed",
  "cancelled",
]);

const TERMINAL_STATUSES = new Set(["cancelled", "completed", "reception_refused"]);

const TRANSITIONS = {
  buyer: {
    pending: ["cancelled"],
    shipped: ["received"],
    delivred: ["received", "reception_refused"],
    received: ["reception_refused"],
  },
  seller: {
    pending: ["confirmed"],
    confirmed: ["cancelled", "ready_for_pickup", "shipped"],
    ready_for_pickup: ["cancelled", "picked_up", "shipped"],
    picked_up: ["completed"],
    shipped: ["delivred"],
    delivred: ["completed"],
    received: ["completed", "reception_refused"],
  },
};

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
  if (normalized === "client") return "buyer";
  return normalized;
};

const ensureParticipant = ({ order, role, userId }) => {
  if (role === "buyer" && order.buyer_id !== userId) {
    const error = new Error("Accès refusé");
    error.status = 403;
    throw error;
  }

  if (role === "seller" && order.seller_id !== userId) {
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

const updateOrderStatus = async ({ orderId, nextStatus, role, userId }) => {
  const normalizedRole = normalizeRole(role);
  if (!["buyer", "seller"].includes(normalizedRole)) {
    const error = new Error("Accès refusé");
    error.status = 403;
    throw error;
  }

  const normalizedNextStatus = normalizeStatus(nextStatus);
  const { rows } = await db.query(
    "SELECT id, buyer_id, seller_id, status FROM orders WHERE id = $1",
    [orderId]
  );
  const order = rows[0];

  if (!order) {
    const error = new Error("Commande introuvable");
    error.status = 404;
    throw error;
  }

  ensureParticipant({ order, role: normalizedRole, userId });
  const currentStatus = normalizeStatus(order.status);
  assertTransitionAllowed({
    currentStatus,
    nextStatus: normalizedNextStatus,
    role: normalizedRole,
  });

  const updateResult = await db.query(
    `
    UPDATE orders
    SET status = $1, updated_at = NOW()
    WHERE id = $2
    RETURNING *
    `,
    [normalizedNextStatus, orderId]
  );

  return updateResult.rows[0];
};

module.exports = {
  updateOrderStatus,
};
