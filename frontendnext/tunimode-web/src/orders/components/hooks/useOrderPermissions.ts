import type { Order } from "@/src/models/Order";
import { getVisibleActions, type OrderRole } from "../domain/orderWorkflow";

export function useOrderPermissions(order: Order, role: OrderRole) {
  const actions = getVisibleActions(order, role);

  return {
    isSellerView: role === "seller",
    isClientView: role === "client",
    canCancel: actions.some((action) => action.id === "cancel"),
    canConfirm: actions.some(
      (action) => action.id === "confirm_order" || action.id === "confirm_reception"
    ),
    canShip: actions.some((action) => action.id === "ship"),
    canComplete: actions.some((action) => action.id === "complete"),
  };
}
