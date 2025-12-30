import type { Order } from "@/src/models/Order";

export type OrderRole = "client" | "seller";

export type OrderStatus =
  | "pending"
  | "confirmed"
  | "shipped"
  | "delivered"
  | "received"
  | "cancelled"
  | "ready_for_pickup"
  | "picked_up"
  | "completed"
  | "receipt_refused";

export type ActionVariant = "primary" | "danger" | "secondary";

export type Action = {
  id: string;
  label: string;
  variant: ActionVariant;
  nextStatus: OrderStatus;
};

const KNOWN_STATUSES: OrderStatus[] = [
  "pending",
  "confirmed",
  "shipped",
  "delivered",
  "received",
  "cancelled",
  "ready_for_pickup",
  "picked_up",
  "completed",
  "receipt_refused",
];

export function normalizeStatus(status: string): OrderStatus {
  const normalized = status === "delivred" ? "delivered" : status;
  return KNOWN_STATUSES.includes(normalized as OrderStatus)
    ? (normalized as OrderStatus)
    : "pending";
}

export function getVisibleActions(order: Order, role: OrderRole): Action[] {
  const status = normalizeStatus(order.status);

  if (role === "client") {
    switch (status) {
      case "pending":
        return [
          {
            id: "cancel",
            label: "Annuler la commande",
            variant: "danger",
            nextStatus: "cancelled",
          },
        ];
      case "shipped":
        return [
          {
            id: "confirm_reception",
            label: "Confirmer la réception",
            variant: "success",
            nextStatus: "received",
          },
        ];
      case "delivered":
        return [
          {
            id: "confirm_reception",
            label: "Confirmer la réception",
            variant: "success",
            nextStatus: "received",
          },
          {
            id: "refuse_reception",
            label: "Refuser la réception",
            variant: "danger",
            nextStatus: "receipt_refused",
          },
        ];
      case "received":
        return [
          {
            id: "refuse_reception",
            label: "Refuser la réception",
            variant: "danger",
            nextStatus: "receipt_refused",
          },
        ];
      default:
        return [];
    }
  }

  switch (status) {
    case "pending":
      return [
        {
          id: "confirm_order",
          label: "Confirmer",
          variant: "primary",
          nextStatus: "confirmed",
        },
        {
          id: "cancel",
          label: "Annuler la commande",
          variant: "danger",
          nextStatus: "cancelled",
        },
      ];
    case "confirmed":
      {
        const actions: Action[] = [];
        if (order.receptionMode === "livraison") {
          actions.push({
            id: "ship",
            label: "Expédier",
            variant: "primary",
            nextStatus: "shipped",
          });
        }
        if (order.receptionMode === "retrait") {
          actions.push({
            id: "ready_for_pickup",
            label: "Prête à retirer",
            variant: "secondary",
            nextStatus: "ready_for_pickup",
          });
        }
        actions.push({
          id: "cancel",
          label: "Annuler la commande",
          variant: "danger",
          nextStatus: "cancelled",
        });
        return actions;
      }
    case "ready_for_pickup":
      return [
        {
          id: "picked_up",
          label: "Retirée",
          variant: "primary",
          nextStatus: "picked_up",
        },
        {
          id: "cancel",
          label: "Annuler la commande",
          variant: "danger",
          nextStatus: "cancelled",
        },
      ];
    case "picked_up":
      return [
        {
          id: "complete",
          label: "Terminer",
          variant: "success",
          nextStatus: "completed",
        },
      ];
    case "shipped":
      return [
        {
          id: "delivered",
          label: "Marquer livrée",
          variant: "primary",
          nextStatus: "delivered",
        },
      ];
    case "delivered":
      return [
        {
          id: "receipt_refused",
          label: "Refus de réception",
          variant: "danger",
          nextStatus: "receipt_refused",
        },
      ];
    case "received":
      return [
        {
          id: "complete",
          label: "Terminer",
          variant: "success",
          nextStatus: "completed",
        },
        {
          id: "receipt_refused",
          label: "Refus de réception",
          variant: "danger",
          nextStatus: "receipt_refused",
        },
      ];
    default:
      return [];
  }
}
