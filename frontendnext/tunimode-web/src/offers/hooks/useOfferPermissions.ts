import { useMemo } from "react";

import { useAuth } from "@/src/context/AuthContext";
import type { Offer } from "@/src/models/Offer";
import type { Order } from "@/src/models/Order";
import {
  canConfirmOffer,
  canRespondToOffer,
  canShowOfferActions,
  isBuyerOffer as isBuyerOfferCheck,
  isOfferAccepted,
  isOfferAwaitingResponse,
  isOfferTerminal,
  isSellerOffer as isSellerOfferCheck,
} from "@/src/offers/domain/offerPermissions";

export const useOfferPermissions = (
  offer: Offer | null,
  orderForOffer: Order | null,
  isOrderCreated: boolean
) => {
  const { user } = useAuth();
  const userId = user?.id;

  const permissions = useMemo(() => {
    const isBuyerOffer = isBuyerOfferCheck(offer, userId);
    const isSellerOffer = isSellerOfferCheck(offer, userId);
    const isTerminal = isOfferTerminal(offer);
    const isAccepted = isOfferAccepted(offer);
    const isAwaitingResponse = isOfferAwaitingResponse(offer, userId);
    const canShowActions = canShowOfferActions({
      offer,
      orderForOffer,
      isBuyerOffer,
      isSellerOffer,
    });
    const canRespond = canRespondToOffer({
      offer,
      orderForOffer,
      isBuyerOffer,
      isSellerOffer,
      userId,
    });
    const canConfirm = canConfirmOffer({
      offer,
      isBuyerOffer,
      isOrderCreated,
    });

    return {
      isBuyerOffer,
      isSellerOffer,
      isTerminal,
      isAccepted,
      isAwaitingResponse,
      canShowActions,
      canRespond,
      canConfirm,
    };
  }, [offer, orderForOffer, userId, isOrderCreated]);

  return permissions;
};
