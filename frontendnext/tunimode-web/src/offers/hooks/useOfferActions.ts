import { useState } from "react";

import type { Offer } from "@/src/models/Offer";
import { useCart } from "@/src/context/CartContext";
import { offersClient } from "@/src/services/offersClient";
import { extractErrorMessage } from "@/src/offers/hooks/utils";

type UseOfferActionsOptions = {
  offer: Offer | null;
  refetchOffers: () => Promise<unknown>;
};

export const useOfferActions = ({
  offer,
  refetchOffers,
}: UseOfferActionsOptions) => {
  const { refresh: refreshCart } = useCart();
  const [error, setError] = useState<string | null>(null);
  const [counterValue, setCounterValue] = useState("");

  const handleAccept = async () => {
    if (!offer) return;
    try {
      await offersClient.acceptOffer(offer.id);
      await refetchOffers();
    } catch (e) {
      setError(extractErrorMessage(e));
    }
  };

  const handleReject = async () => {
    if (!offer) return;
    try {
      await offersClient.rejectOffer(offer.id);
      await refetchOffers();
    } catch (e) {
      setError(extractErrorMessage(e));
    }
  };

  const handleCounter = async () => {
    if (!offer) return;
    const nextValue = Number(counterValue);
    if (!Number.isFinite(nextValue) || nextValue <= 0) {
      return;
    }
    try {
      await offersClient.counterOffer(offer.id, nextValue);
      setCounterValue("");
      await refetchOffers();
    } catch (e) {
      setError(extractErrorMessage(e));
    }
  };

  const handleConfirm = async () => {
    if (!offer) return;
    try {
      await offersClient.confirmOffer(offer.id);
      await refetchOffers();
      await refreshCart();
    } catch (e) {
      setError(extractErrorMessage(e));
    }
  };

  return {
    error,
    counterValue,
    setCounterValue,
    handleAccept,
    handleReject,
    handleCounter,
    handleConfirm,
  };
};
