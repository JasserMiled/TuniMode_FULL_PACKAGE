"use client";

import { memo } from "react";
import TransactionPricing from "@/src/components/transactions/TransactionPricing";

type Props = {
  isOfferOrder: boolean;
  referenceTotal: number;
  proposedTotal: number;
  totalAmount: number;
  formatAmount: (value?: number | null) => string;
};

const OrderPricing = memo(function OrderPricing({
  isOfferOrder,
  referenceTotal,
  proposedTotal,
  totalAmount,
  formatAmount,
}: Props) {
  const totalLabel = isOfferOrder
    ? undefined
    : `Total : ${formatAmount(totalAmount)} TND`;
  const referenceTotalLabel = isOfferOrder
    ? `Total par défaut : ${formatAmount(referenceTotal)} TND`
    : undefined;
  const proposedTotalLabel = isOfferOrder
    ? `Prix proposé : ${formatAmount(proposedTotal)} TND`
    : undefined;

  return (
    <TransactionPricing
      totalLabel={totalLabel}
      referenceTotalLabel={referenceTotalLabel}
      proposedTotalLabel={proposedTotalLabel}
    />
  );
});

export default OrderPricing;
