"use client";

import { useCallback, useMemo, useState } from "react";
import { CartItem } from "@/src/models/CartItem";
import { getOfferRange, isOfferValid } from "../domain/offer";

export type OfferState = {
  min: number;
  max: number;
  offeredValue: number | null;
  isValid: boolean;
  total: number;
};

type UseCartOffersParams = {
  items: CartItem[];
  checkoutOffer: (variantId: number, offeredPrice: number) => Promise<void>;
};

type SubmitResult = {
  status: "success" | "invalid" | "missing";
};

export const useCartOffers = ({ items, checkoutOffer }: UseCartOffersParams) => {
  const [offerInputs, setOfferInputs] = useState<Record<number, string>>({});
  const [submittingVariantId, setSubmittingVariantId] = useState<number | null>(
    null
  );

  const getItem = useCallback(
    (variantId: number) => items.find((item) => item.variantId === variantId),
    [items]
  );

  const setOfferInput = useCallback((variantId: number, value: string) => {
    setOfferInputs((prev) => ({
      ...prev,
      [variantId]: value,
    }));
  }, []);

  const getOfferState = useCallback(
    (variantId: number): OfferState => {
      const item = getItem(variantId);
      const total = item ? item.price * item.quantity : 0;
      const { min, max } = getOfferRange(total);
      const rawInput = offerInputs[variantId];
      const hasInput = rawInput !== undefined && rawInput !== "";
      const numericValue = hasInput ? Number(rawInput) : NaN;
      const offeredValue = Number.isFinite(numericValue) ? numericValue : null;
      const isValid = item && hasInput ? isOfferValid(numericValue, total) : false;

      return {
        min,
        max,
        offeredValue,
        isValid,
        total,
      };
    },
    [getItem, offerInputs]
  );

  const submitOffer = useCallback(
    async (variantId: number): Promise<SubmitResult> => {
      const item = getItem(variantId);
      if (!item) {
        return { status: "missing" };
      }

      const rawInput = offerInputs[variantId];
      const offeredValue = Number(rawInput);
      const total = item.price * item.quantity;

      if (!isOfferValid(offeredValue, total)) {
        return { status: "invalid" };
      }

      setSubmittingVariantId(variantId);
      try {
        await checkoutOffer(variantId, offeredValue);
        setOfferInputs((prev) => ({ ...prev, [variantId]: "" }));
        return { status: "success" };
      } finally {
        setSubmittingVariantId(null);
      }
    },
    [checkoutOffer, getItem, offerInputs]
  );

  return useMemo(
    () => ({
      offerInputs,
      submittingVariantId,
      setOfferInput,
      getOfferState,
      submitOffer,
    }),
    [offerInputs, submittingVariantId, setOfferInput, getOfferState, submitOffer]
  );
};
