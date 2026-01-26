import { Order } from "@/src/models/Order";
import { normalizeStatus } from "@/src/orders/components/domain/orderWorkflow";

const eligibleForReviewStatuses = new Set([
  "pending",
  "confirmed",
  "shipped",
  "delivered",
  "ready_for_pickup",
  "picked_up",
  "received",
  "completed",
]);

export const normalizeOrderStatus = (status?: string | null) =>
  status ? normalizeStatus(status) : null;

export const isEligibleForReviewStatus = (status?: string | null) =>
  Boolean(status && eligibleForReviewStatuses.has(status));

export const canEvaluateOrderReview = (
  order: Order | null,
  userId?: number | null
) => {
  if (!order || !userId) return false;

  const normalizedStatus = normalizeOrderStatus(order.status);
  if (!normalizedStatus || !isEligibleForReviewStatus(normalizedStatus)) return false;

  return (
    Number(userId) === Number(order.clientId) ||
    Number(userId) === Number(order.sellerId)
  );
};

export const getReviewActionLabel = (role?: string | null) =>
  role === "seller" ? "Évaluer le client" : "Évaluer le vendeur";
