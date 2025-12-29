"use client";

import { memo } from "react";
import type { MouseEvent } from "react";
import type { Order } from "@/src/models/Order";
import TransactionParticipants from "@/src/components/transactions/TransactionParticipants";

type Props = {
  order: Order;
  isSellerView: boolean;
  safeClientName: string;
  safeSellerName: string;
  onStopPropagation: (event: MouseEvent<HTMLElement>) => void;
};

const OrderParticipants = memo(function OrderParticipants({
  order,
  isSellerView,
  safeClientName,
  safeSellerName,
  onStopPropagation,
}: Props) {
  if (isSellerView) {
    return (
      <TransactionParticipants
        label="Client :"
        userId={order.clientId}
        fallbackName={safeClientName}
        missingLabel="Client introuvable"
        onStopPropagation={onStopPropagation}
        wrapperClassName="whitespace-nowrap"
        innerWrapperClassName="text-sm mt-1 inline-flex items-center gap-1"
      />
    );
  }

  return (
    <TransactionParticipants
      label="Vendeur :"
      userId={order.sellerId}
      fallbackName={safeSellerName}
      missingLabel="Vendeur introuvable"
      onStopPropagation={onStopPropagation}
      innerWrapperClassName="text-sm mt-1 inline-flex items-center gap-1"
    />
  );
});

export default OrderParticipants;
