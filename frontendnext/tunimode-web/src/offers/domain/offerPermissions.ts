import type { Offer } from "@/src/models/Offer";
import type { Order } from "@/src/models/Order";

export const isBuyerOffer = (offer: Offer | null, userId?: number): boolean =>
  Boolean(offer && userId && offer.buyerId === userId);

export const isSellerOffer = (offer: Offer | null, userId?: number): boolean =>
  Boolean(offer && userId && offer.sellerId === userId);

export const isOfferTerminal = (offer: Offer | null): boolean =>
  offer?.status === "OFFER_REJECTED" || offer?.status === "OFFER_EXPIRED";

export const isOfferAccepted = (offer: Offer | null): boolean =>
  offer?.status === "OFFER_ACCEPTED";

export const isOfferAwaitingResponse = (
  offer: Offer | null,
  userId?: number
): boolean =>
  Boolean(
    (offer?.status === "OFFER_SUBMITTED" ||
      offer?.status === "COUNTER_OFFER_SENT") &&
      offer?.lastSenderId === userId
  );

export const canShowOfferActions = (params: {
  offer: Offer | null;
  orderForOffer: Order | null;
  isBuyerOffer: boolean;
  isSellerOffer: boolean;
}): boolean => {
  const { offer, orderForOffer, isBuyerOffer, isSellerOffer } = params;
  if (!offer) return false;
  if (orderForOffer) return false;
  if (isOfferTerminal(offer) || isOfferAccepted(offer)) return false;

  const offerStatus = offer.status;
  const hasValidStatus =
    offerStatus === "OFFER_SUBMITTED" ||
    offerStatus === "COUNTER_OFFER_SENT" ||
    offerStatus === "WAITING_FOR_BUYER_CONFIRMATION";

  return Boolean((isBuyerOffer || isSellerOffer) && hasValidStatus);
};

export const canRespondToOffer = (params: {
  offer: Offer | null;
  orderForOffer: Order | null;
  isBuyerOffer: boolean;
  isSellerOffer: boolean;
  userId?: number;
}): boolean => {
  const canShow = canShowOfferActions(params);
  const awaitingResponse = isOfferAwaitingResponse(params.offer, params.userId);
  return canShow && !awaitingResponse;
};

export const canConfirmOffer = (params: {
  offer: Offer | null;
  isBuyerOffer: boolean;
  isOrderCreated: boolean;
}): boolean =>
  params.isBuyerOffer && isOfferAccepted(params.offer) && !params.isOrderCreated;
