export const OFFER_STATUS_LABEL: Record<string, string> = {
  ORDER_CREATED: "Article ajouté au panier",
  OFFER_SUBMITTED: "Offre soumise",
  COUNTER_OFFER_SENT: "Contre-offre",
  OFFER_ACCEPTED: "Offre acceptée",
  OFFER_REJECTED: "Offre refusée",
  OFFER_EXPIRED: "Offre expirée",
  WAITING_FOR_BUYER_CONFIRMATION: "En attente de confirmation",
};

export const OFFER_STATUS_COLOR: Record<string, string> = {
  ORDER_CREATED: "bg-emerald-100 text-emerald-700",
  OFFER_ACCEPTED: "bg-emerald-100 text-emerald-700",
  OFFER_REJECTED: "bg-red-100 text-red-700",
  OFFER_EXPIRED: "bg-gray-100 text-gray-600",
  COUNTER_OFFER_SENT: "bg-blue-100 text-blue-700",
  WAITING_FOR_BUYER_CONFIRMATION: "bg-amber-100 text-amber-700",
  OFFER_SUBMITTED: "bg-purple-100 text-purple-700",
};

export const getOfferStatusLabel = (status: string) =>
  OFFER_STATUS_LABEL[status] ?? status;

export const getOfferStatusColor = (status: string) =>
  OFFER_STATUS_COLOR[status] ?? "bg-purple-100 text-purple-700";
