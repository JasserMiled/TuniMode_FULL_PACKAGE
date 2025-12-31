import { ListingStats } from "@/src/models/SellerStats";

export const STATUS_LABELS: Record<string, string> = {
  pending: "En attente",
  confirmed: "Confirmée",
  shipped: "Expédiée",
  delivred: "Livrée",
  delivered: "Livrée",
  ready_for_pickup: "Prête",
  picked_up: "Retirée",
  received: "Reçue",
  reception_refused: "Refusée",
  completed: "Terminée",
  cancelled: "Annulée",
};

export const STATUS_COLORS: Record<string, string> = {
  pending: "#f59e0b",
  confirmed: "#3b82f6",
  shipped: "#6366f1",
  delivred: "#22c55e",
  delivered: "#22c55e",
  ready_for_pickup: "#0ea5e9",
  picked_up: "#14b8a6",
  received: "#16a34a",
  reception_refused: "#ef4444",
  completed: "#0f766e",
  cancelled: "#dc2626",
};

export const formatStatus = (status?: string) =>
  STATUS_LABELS[status ?? ""] ?? status?.replace(/_/g, " ") ?? "—";

export const formatDate = (value?: string | null) => {
  if (!value) return "Date inconnue";
  return new Date(value).toLocaleDateString("fr-FR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

export const totalFromCounts = (counts?: Record<string, number>) =>
  Object.values(counts ?? {}).reduce((acc, v) => acc + v, 0);

export const paginate = <T,>(items: T[], page: number, size: number) => {
  const start = (page - 1) * size;
  return items.slice(start, start + size);
};

export const formatCurrency = (value: number) =>
  `${value.toLocaleString("fr-FR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })} DT`;

export const getListingStatusInfo = (listing: ListingStats) => {
  const rawStatus =
    listing.status ??
    listing.listing?.status ??
    (listing.listing?.isDeleted ? "deleted" : "active");

  const isDeleted = rawStatus === "deleted";

  return {
    label: isDeleted ? "Supprimée" : "Active",
    classes: isDeleted
      ? "border border-red-200 bg-red-50 text-red-700"
      : "border border-green-200 bg-green-50 text-green-700",
  };
};
