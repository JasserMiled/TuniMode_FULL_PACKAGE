"use client";

import { useMemo } from "react";
import type { Offer } from "@/src/models/Offer";
import type { Order } from "@/src/models/Order";
import {
  getVisibleOfferActions,
  normalizeStatus,
} from "@/src/offers/components/domain/offerWorkflow";

type UseOfferPermissionsParams = {
  offer: Offer;
  userId?: number;
  ordersByOffer: Order[];
};

export function useOfferPermissions({
  offer,
  userId,
  ordersByOffer,
}: UseOfferPermissionsParams) {
  return useMemo(() => {
    const hasCreatedOrder = ordersByOffer.some(
      (order) => order.offerId === offer.id
    );

    const status = normalizeStatus(offer.status);
    const isTerminal = status === "OFFER_REJECTED" || status === "OFFER_EXPIRED";

    const isBuyer = offer.buyerId === userId;
    const isSeller = offer.sellerId === userId;
    const role = isBuyer ? "buyer" : isSeller ? "seller" : null;

    const visibleActions = role
      ? getVisibleOfferActions(offer, role, userId)
      : [];

    const hasResponseAction = visibleActions.some((action) =>
      ["accept", "reject", "counter"].includes(action.handler)
    );

    const canRespond = !hasCreatedOrder && hasResponseAction;
    const canCounter =
      !hasCreatedOrder && visibleActions.some((action) => action.handler === "counter");

    return {
      isBuyer,
      isSeller,
      canRespond,
      canCounter,
      hasCreatedOrder,
      isTerminal,
    };
  }, [offer, ordersByOffer, userId]);
}
