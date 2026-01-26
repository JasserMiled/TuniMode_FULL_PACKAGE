import type { Offer } from "@/src/models/Offer";

export const offerStatusLabel = (status: string): string => {
  switch (status) {
    case "ORDER_CREATED":
      return "Article commandé";
    case "OFFER_SUBMITTED":
      return "Offre soumise";
    case "COUNTER_OFFER_SENT":
      return "Contre-offre";
    case "OFFER_ACCEPTED":
      return "Offre acceptée";
    case "OFFER_REJECTED":
      return "Offre refusée";
    case "OFFER_EXPIRED":
      return "Offre expirée";
    case "WAITING_FOR_BUYER_CONFIRMATION":
      return "En attente de confirmation";
    default:
      return status;
  }
};

export const offerStatusColor = (status: string): string => {
  switch (status) {
    case "ORDER_CREATED":
      return "bg-emerald-100 text-emerald-700";
    case "OFFER_ACCEPTED":
      return "bg-emerald-100 text-emerald-700";
    case "OFFER_REJECTED":
      return "bg-red-100 text-red-700";
    case "OFFER_EXPIRED":
      return "bg-gray-100 text-gray-600";
    case "COUNTER_OFFER_SENT":
      return "bg-blue-100 text-blue-700";
    case "WAITING_FOR_BUYER_CONFIRMATION":
      return "bg-amber-100 text-amber-700";
    case "OFFER_SUBMITTED":
    default:
      return "bg-purple-100 text-purple-700";
  }
};

export const getOfferDisplayStatus = (
  offer: Offer | null,
  isOrderCreated: boolean
): string | null => {
  if (!offer) return null;
  return isOrderCreated ? "ORDER_CREATED" : offer.status;
};
