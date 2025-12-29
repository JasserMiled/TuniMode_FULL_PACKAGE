import { useMemo } from "react";
import { Listing } from "@/src/models/Listing";
import {
  computeDefaultTotal,
  computeMinimumTotal,
  computeUnitPrice,
  isPriceValid,
} from "@/src/offers/components/OfferModal/domain/offerRules";

export const useOfferPricingRules = (
  listing: Listing,
  quantity: number,
  proposedTotal: number
) => {
  const unitPrice = useMemo(() => computeUnitPrice(listing), [listing]);

  const defaultTotal = useMemo(
    () => computeDefaultTotal(unitPrice, quantity),
    [unitPrice, quantity]
  );

  const minimumTotal = useMemo(
    () => computeMinimumTotal(defaultTotal),
    [defaultTotal]
  );

  const isValidProposedPrice = useMemo(
    () => isPriceValid(proposedTotal, minimumTotal, defaultTotal),
    [proposedTotal, minimumTotal, defaultTotal]
  );

  return {
    unitPrice,
    defaultTotal,
    minimumTotal,
    isValidProposedPrice,
  };
};
