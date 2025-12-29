"use client";

import { useMemo } from "react";
import type { Offer } from "@/src/models/Offer";
import type { Order } from "@/src/models/Order";
import { sanitizeText } from "@/src/utils/sanitize";
import { normalizeStatus } from "@/src/offers/components/domain/offerWorkflow";

type UseOfferPresentationParams = {
  offer: Offer;
  ordersByOffer: Order[];
};

export function useOfferPresentation({
  offer,
  ordersByOffer,
}: UseOfferPresentationParams) {
  return useMemo(() => {
    const safeProductTitle = sanitizeText(offer.product.title);
    const safeBuyerName = sanitizeText(offer.buyerName);
    const safeSellerName = sanitizeText(offer.sellerName);

    const referenceTotal = offer.defaultPrice ?? offer.product.price;

    const isOfferAccepted = normalizeStatus(offer.status) === "OFFER_ACCEPTED";

    const isOfferOrder = ordersByOffer.some(
      (order) => order.offerId === offer.id
    );

    const displayStatus = isOfferOrder ? "ORDER_CREATED" : offer.status;

    return {
      safeProductTitle,
      safeBuyerName,
      safeSellerName,
      referenceTotal,
      isOfferAccepted,
      isOfferOrder,
      displayStatus,
    };
  }, [offer, ordersByOffer]);
}
