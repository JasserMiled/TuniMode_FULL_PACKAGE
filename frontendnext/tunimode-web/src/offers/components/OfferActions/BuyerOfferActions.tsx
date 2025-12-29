"use client";

import { memo } from "react";
import type { MouseEvent } from "react";
import type { Offer } from "@/src/models/Offer";
import useOfferActions from "@/src/hooks/useOfferActions";
import {
  getVisibleOfferActions,
  getWaitingLabel,
} from "@/src/offers/components/domain/offerWorkflow";
import OfferActionButton from "@/src/offers/components/OfferActions/OfferActionButton";

type BuyerOfferActionsProps = {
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

function BuyerOfferActions({
  offer,
  userId,
  canRespond,
  hasCreatedOrder,
  isTerminal,
  isOfferAccepted,
  onRefetchOrders,
  onRefetchOffers,
  onStopPropagation,
}: BuyerOfferActionsProps) {
  const { confirmOffer, acceptOffer, rejectOffer } = useOfferActions({
    onRefetchOrders,
    onRefetchOffers,
  });

  const actions = getVisibleOfferActions(offer, "buyer", userId);
  const waitingLabel = getWaitingLabel(offer, userId);

  const canShowActions =
    !hasCreatedOrder &&
    !isTerminal &&
    !isOfferAccepted &&
    (actions.length > 0 || Boolean(waitingLabel));

  return (
    <div className="flex flex-wrap gap-2 mt-3">
      {!hasCreatedOrder &&
        actions
          .filter((action) => action.handler === "confirm")
          .map((action) => (
            <OfferActionButton
              key={action.id}
              label={action.label}
              variant={action.variant}
              className="bg-emerald-600 text-white"
              onClick={(event) => {
                onStopPropagation(event);
                confirmOffer(offer.id);
              }}
            />
          ))}

      {canShowActions && canRespond && (
        <>
          {actions
            .filter((action) => ["accept", "reject"].includes(action.handler))
            .map((action) => (
              <OfferActionButton
                key={action.id}
                label={action.label}
                variant={action.variant}
                onClick={(event) => {
                  onStopPropagation(event);
                  if (action.handler === "accept") {
                    acceptOffer(offer.id);
                    return;
                  }
                  rejectOffer(offer.id);
                }}
              />
            ))}
        </>
      )}

      {canShowActions && !canRespond && waitingLabel && (
        <span className="text-sm text-gray-500 italic">{waitingLabel}</span>
      )}
    </div>
  );
}

export default memo(BuyerOfferActions);
