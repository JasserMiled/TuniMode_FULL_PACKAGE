import { Order } from "@/src/models/Order";

const eligibleForReviewStatuses = new Set([
  "PENDING",
  "confirmed",
  "shipped",
  "delivered",
  "delivred",
  "ready_for_pickup",
  "picked_up",
  "received",
  "completed",
]);

export const isEligibleForReviewStatus = (status?: string | null) =>
  Boolean(status && eligibleForReviewStatuses.has(status));

export const canUserReviewOrder = (order: Order, userId?: number | null) =>
  Boolean(
    userId &&
      (Number(userId) === Number(order.clientId) ||
        Number(userId) === Number(order.sellerId))
  );
