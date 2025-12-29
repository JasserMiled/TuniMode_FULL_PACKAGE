"use client";

import { memo, type SyntheticEvent } from "react";
import type { Order } from "@/src/models/Order";
import UserRatingLink from "@/src/components/UserRatingLink";

type Props = {
  order: Order;
  isSellerView: boolean;
  safeClientName: string;
  safeSellerName: string;
  onStopPropagation: (event: SyntheticEvent) => void;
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
      <div
        className="text-sm mt-1 inline-flex items-center gap-1 whitespace-nowrap"
        onClick={onStopPropagation}
      >
        {order.clientId ? (
          <div
            className="text-sm mt-1 inline-flex items-center gap-1"
            onClick={onStopPropagation}
          >
            <span className="text-gray-600">Client :</span>
            <UserRatingLink
              userId={order.clientId}
              fallbackName={safeClientName}
              className="inline-flex items-center gap-1 underline"
            />
          </div>
        ) : (
          <span className="text-gray-400 italic">Client introuvable</span>
        )}
      </div>
    );
  }

  return (
    <div
      className="text-sm mt-1 inline-flex items-center gap-1"
      onClick={onStopPropagation}
    >
      {order.sellerId ? (
        <div
          className="text-sm mt-1 inline-flex items-center gap-1"
          onClick={onStopPropagation}
        >
          <span className="text-gray-600">Vendeur :</span>
          <UserRatingLink
            userId={order.sellerId}
            fallbackName={safeSellerName}
            className="inline-flex items-center gap-1 underline"
          />
        </div>
      ) : (
        <span className="text-gray-400 italic">Vendeur introuvable</span>
      )}
    </div>
  );
});

export default OrderParticipants;
