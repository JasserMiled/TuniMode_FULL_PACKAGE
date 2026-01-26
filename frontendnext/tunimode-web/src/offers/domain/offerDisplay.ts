import type { Offer } from "@/src/models/Offer";
import type { Order } from "@/src/models/Order";
import { sanitizeText } from "@/src/utils/sanitize";

export const getFormattedOfferDate = (
  offer: Offer | null,
  orderForOffer: Order | null
): string => {
  const formattedOfferDate = orderForOffer?.createdAt ?? offer?.createdAt;
  return formattedOfferDate
    ? new Date(formattedOfferDate).toLocaleDateString("fr-FR")
    : "—";
};

export const getOfferDisplayValues = (
  offer: Offer | null,
  orderForOffer: Order | null
): {
  safeProductTitle: string;
  safeSellerName: string;
  sellerUserId?: number;
  sellerRating: number;
  sellerReviewsCount: number;
  orderReference: string;
  offerColor: string;
  offerSize: string;
  quantity: number | undefined;
  receptionModeLabel: "Livraison" | "Retrait";
} => {
  const safeProductTitle = sanitizeText(offer?.product.title);
  const safeSellerName = sanitizeText(offer?.product.sellerName);
  const sellerUserId = offer?.product.userId;
  const sellerRating = offer?.product.sellerRating ?? 0;
  const sellerReviewsCount = offer?.product.sellerReviewsCount ?? 0;
  const orderReference = sanitizeText(orderForOffer?.orderReference) || "—";
  const offerColor = sanitizeText(orderForOffer?.color) || "—";
  const offerSize = sanitizeText(orderForOffer?.size) || "—";
  const quantity = orderForOffer?.quantity ?? offer?.quantity;
  const receptionModeLabel =
    (orderForOffer?.receptionMode ?? offer?.receptionMode) === "livraison"
      ? "Livraison"
      : "Retrait";

  return {
    safeProductTitle,
    safeSellerName,
    sellerUserId,
    sellerRating,
    sellerReviewsCount,
    orderReference,
    offerColor,
    offerSize,
    quantity,
    receptionModeLabel,
  };
};
