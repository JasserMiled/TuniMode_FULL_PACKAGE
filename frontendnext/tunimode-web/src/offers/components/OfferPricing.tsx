"use client";

import { memo } from "react";

type OfferPricingProps = {
  referenceTotal: number;
  proposedPrice: number;
  formatAmount: (value?: number | null) => string;
};

function OfferPricing({
  referenceTotal,
  proposedPrice,
  formatAmount,
}: OfferPricingProps) {
  return (
    <>
      <p className="text-sm text-gray-600">
        Total par défaut : {formatAmount(referenceTotal)} TND
      </p>
      <p className="text-sm text-gray-800 font-semibold">
        Prix proposé : {formatAmount(proposedPrice)} TND
      </p>
    </>
  );
}

export default memo(OfferPricing);
