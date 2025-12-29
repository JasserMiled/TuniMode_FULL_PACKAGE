"use client";

import { memo } from "react";
import type { MouseEvent } from "react";
import UserRatingLink from "@/src/components/UserRatingLink";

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
  return (
    <div
      className="text-sm mt-1 inline-flex items-center gap-1"
      onClick={onStopPropagation}
    >
      {isSellerView ? (
        <>
          <span className="text-gray-600">Client :</span>
          <UserRatingLink
            userId={buyerId}
            fallbackName={buyerName}
            className="inline-flex items-center gap-1 underline"
          />
        </>
      ) : (
        <>
          <span className="text-gray-600">Vendeur :</span>
          <UserRatingLink
            userId={sellerId}
            fallbackName={sellerName}
            className="inline-flex items-center gap-1 underline"
          />
        </>
      )}
    </div>
  );
}

export default memo(OfferParticipants);
