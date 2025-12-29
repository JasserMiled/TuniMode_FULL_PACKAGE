"use client";

import { memo } from "react";
import TransactionPricing from "@/src/components/transactions/TransactionPricing";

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
  const referenceTotalLabel = `Total par défaut : ${formatAmount(referenceTotal)} TND`;
  const proposedTotalLabel = `Prix proposé : ${formatAmount(proposedPrice)} TND`;

  return (
    <TransactionPricing
      referenceTotalLabel={referenceTotalLabel}
      proposedTotalLabel={proposedTotalLabel}
    />
  );
}

export default memo(OfferPricing);
