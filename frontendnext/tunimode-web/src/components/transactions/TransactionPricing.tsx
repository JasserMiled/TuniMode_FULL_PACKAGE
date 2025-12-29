"use client";

import { memo } from "react";

type TransactionPricingProps = {
  totalLabel?: string;
  referenceTotalLabel?: string;
  proposedTotalLabel?: string;
};

const TransactionPricing = memo(function TransactionPricing({
  totalLabel,
  referenceTotalLabel,
  proposedTotalLabel,
}: TransactionPricingProps) {
  if (totalLabel) {
    return <p className="text-sm text-gray-600">{totalLabel}</p>;
  }

  return (
    <>
      {referenceTotalLabel && (
        <p className="text-sm text-gray-600">{referenceTotalLabel}</p>
      )}
      {proposedTotalLabel && (
        <p className="text-sm text-gray-800 font-semibold">
          {proposedTotalLabel}
        </p>
      )}
    </>
  );
});

export default TransactionPricing;
