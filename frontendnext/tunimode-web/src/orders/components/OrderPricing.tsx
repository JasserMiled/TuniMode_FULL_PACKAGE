"use client";

import { memo } from "react";
import TransactionPricing from "@/src/components/transactions/TransactionPricing";

type Props = {
  isOfferOrder: boolean;
  productTotal?: number | null;
  deliveryPrice?: number | null;
  referenceTotal: number;
  proposedTotal: number;
  totalAmount: number;
  formatAmount: (value?: number | null) => string;
};

const OrderPricing = memo(function OrderPricing({
  isOfferOrder,
  productTotal,
  deliveryPrice,
  referenceTotal,
  proposedTotal,
  totalAmount,
  formatAmount,
}: Props) {
  const resolvedDeliveryPrice = deliveryPrice ?? 0;
  const deliveryLabel =
    resolvedDeliveryPrice === 0
      ? "Free delivery"
      : `${formatAmount(resolvedDeliveryPrice)} TND`;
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
    <>
      {productTotal !== null && productTotal !== undefined && (
        <p className="text-sm text-gray-600">
          Prix produit : {formatAmount(productTotal)} TND
        </p>
      )}
      <p className="text-sm text-gray-600">Prix livraison : {deliveryLabel}</p>
      <TransactionPricing
        totalLabel={totalLabel}
        referenceTotalLabel={referenceTotalLabel}
        proposedTotalLabel={proposedTotalLabel}
      />
    </>
  );
});

export default OrderPricing;
