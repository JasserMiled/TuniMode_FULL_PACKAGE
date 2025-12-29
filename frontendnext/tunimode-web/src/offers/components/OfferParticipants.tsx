"use client";

import { memo } from "react";
import type { MouseEvent } from "react";
import TransactionParticipants from "@/src/components/transactions/TransactionParticipants";

type OfferParticipantsProps = {
  isSellerView: boolean;
  buyerId: number;
  sellerId: number;
  buyerName: string;
  sellerName: string;
  onStopPropagation: (event: MouseEvent<HTMLElement>) => void;
};

function OfferParticipants({
  isSellerView,
  buyerId,
  sellerId,
  buyerName,
  sellerName,
  onStopPropagation,
}: OfferParticipantsProps) {
  if (isSellerView) {
    return (
      <TransactionParticipants
        label="Client :"
        userId={buyerId}
        fallbackName={buyerName}
        onStopPropagation={onStopPropagation}
      />
    );
  }

  return (
    <TransactionParticipants
      label="Vendeur :"
      userId={sellerId}
      fallbackName={sellerName}
      onStopPropagation={onStopPropagation}
    />
  );
}

export default memo(OfferParticipants);
