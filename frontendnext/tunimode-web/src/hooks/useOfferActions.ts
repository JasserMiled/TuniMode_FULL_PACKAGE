"use client";

import { useCallback } from "react";
import { offersClient } from "@/src/services/offersClient";
import { useCart } from "@/src/context/CartContext";

type UseOfferActionsOptions = {
  onRefetchOrders: () => Promise<any>;
  onRefetchOffers: () => Promise<any>;
};

export default function useOfferActions({
  onRefetchOrders,
  onRefetchOffers,
}: UseOfferActionsOptions) {
  const { refresh: refreshCart } = useCart();
  const confirmOffer = useCallback(
    (offerId: number) =>
      offersClient
        .confirmOffer(offerId)
        .then(() =>
          Promise.all([onRefetchOrders(), onRefetchOffers(), refreshCart()])
        ),
    [onRefetchOrders, onRefetchOffers, refreshCart]
  );

  const acceptOffer = useCallback(
    (offerId: number) =>
      offersClient.acceptOffer(offerId).then(() => onRefetchOffers()),
    [onRefetchOffers]
  );

  const rejectOffer = useCallback(
    (offerId: number) =>
      offersClient.rejectOffer(offerId).then(() => onRefetchOffers()),
    [onRefetchOffers]
  );

  const counterOffer = useCallback(
    (offerId: number, price: number) =>
      offersClient.counterOffer(offerId, price).then(() => onRefetchOffers()),
    [onRefetchOffers]
  );

  return {
    confirmOffer,
    acceptOffer,
    rejectOffer,
    counterOffer,
  };
}
