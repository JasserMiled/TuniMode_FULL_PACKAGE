export const ORDER_STATUS_LABEL: Record<string, string> = {
  confirmed: "Confirmée",
  shipped: "Expédiée",
  delivered: "Livrée",
  delivred: "Livrée",
  ready_for_pickup: "À retirer",
  picked_up: "Retirée",
  received: "Reçue",
  completed: "Terminée",
  cancelled: "Annulée",
  refused: "Refusée",
  receipt_refused: "Réception refusée",
  reception_refused: "Réception refusée",
};

export const ORDER_STATUS_COLOR: Record<string, string> = {
  confirmed: "bg-blue-100 text-blue-700",
  shipped: "bg-purple-100 text-purple-700",
  delivered: "bg-indigo-100 text-indigo-700",
  delivred: "bg-indigo-100 text-indigo-700",
  ready_for_pickup: "bg-orange-100 text-orange-700",
  picked_up: "bg-teal-100 text-teal-700",
  received: "bg-green-100 text-green-700",
  completed: "bg-emerald-100 text-emerald-700",
  cancelled: "bg-red-100 text-red-700",
  refused: "bg-red-100 text-red-700",
  receipt_refused: "bg-red-100 text-red-700",
  reception_refused: "bg-red-100 text-red-700",
};

export const getOrderStatusLabel = (status?: string) =>
  ORDER_STATUS_LABEL[status ?? ""] ?? "En attente";

export const getOrderStatusColor = (status?: string) =>
  ORDER_STATUS_COLOR[status ?? ""] ?? "bg-orange-100 text-orange-700";
