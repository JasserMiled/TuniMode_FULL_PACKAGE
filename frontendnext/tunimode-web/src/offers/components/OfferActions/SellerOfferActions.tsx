"use client";

import { memo } from "react";
import type { MouseEvent } from "react";
import type { Offer } from "@/src/models/Offer";
import useOfferActions from "@/src/hooks/useOfferActions";
import {
  getVisibleOfferActions,
  getWaitingLabel,
} from "@/src/offers/components/domain/offerWorkflow";
import Button from "@/src/components/Button";

type SellerOfferActionsProps = {
  offer: Offer;
  userId?: number;
  canRespond: boolean;
  hasCreatedOrder: boolean;
  isTerminal: boolean;
  isOfferAccepted: boolean;
  onRefetchOrders: () => Promise<any>;
  onRefetchOffers: () => Promise<any>;
  onStopPropagation: (event: MouseEvent<HTMLElement>) => void;
};

type ButtonVariant = "primary" | "secondary" | "success" | "warning" | "error";

const resolveButtonVariant = (variant: "primary" | "danger" | "secondary") =>
  (variant === "danger" ? "error" : variant) as ButtonVariant;

function SellerOfferActions({
  offer,
  userId,
  canRespond,
  hasCreatedOrder,
  isTerminal,
  isOfferAccepted,
  onRefetchOrders,
  onRefetchOffers,
  onStopPropagation,
}: SellerOfferActionsProps) {
  const { acceptOffer, rejectOffer } = useOfferActions({
    onRefetchOrders,
    onRefetchOffers,
  });

  const actions = getVisibleOfferActions(offer, "seller", userId);
  const waitingLabel = getWaitingLabel(offer, userId);

  const canShowActions =
    !hasCreatedOrder &&
    !isTerminal &&
    !isOfferAccepted &&
    (actions.length > 0 || Boolean(waitingLabel));

  return (
<div className="flex flex-col gap-2 items-end">
      {canShowActions && canRespond && (
        <>
          {actions
            .filter((action) => ["accept", "reject"].includes(action.handler))
            .map((action) => (
              <Button
                key={action.id}
                size="sm"
                variant={resolveButtonVariant(action.variant)}
				className="w-32"
                onClick={(event) => {
                  onStopPropagation(event);
                  if (action.handler === "accept") {
                    acceptOffer(offer.id);
                    return;
                  }
                  rejectOffer(offer.id);
                }}
              >
                {action.label}
              </Button>
            ))}
        </>
      )}

      {canShowActions && !canRespond && waitingLabel && (
        <span className="text-sm text-gray-500 italic">{waitingLabel}</span>
      )}
    </div>
  );
}

export default memo(SellerOfferActions);
