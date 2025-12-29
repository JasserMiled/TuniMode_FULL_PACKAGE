"use client";

import { memo } from "react";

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
  if (isOfferOrder) {
    return (
      <>
        <p className="text-sm text-gray-600">
          Total par défaut : {formatAmount(referenceTotal)} TND
        </p>
        <p className="text-sm text-gray-800 font-semibold">
          Prix proposé : {formatAmount(proposedTotal)} TND
        </p>
      </>
    );
  }

  return (
    <p className="text-sm text-gray-600">
      Total : {formatAmount(totalAmount)} TND
    </p>
  );
});

export default OrderPricing;
