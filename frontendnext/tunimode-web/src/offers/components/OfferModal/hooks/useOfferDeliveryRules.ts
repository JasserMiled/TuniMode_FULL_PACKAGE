import { useMemo } from "react";
import { Listing } from "@/src/models/Listing";
import {
  getAvailableDeliveryModes,
  validateDelivery,
} from "@/src/offers/components/OfferModal/domain/offerRules";

export const useOfferDeliveryRules = (
  listing: Listing,
  deliveryMode: "retrait" | "livraison",
  deliveryAddress: string,
  deliveryPhone: string
) => {
  const availableModes = useMemo(
    () => getAvailableDeliveryModes(listing),
    [listing]
  );

  const validation = useMemo(
    () => validateDelivery(deliveryMode, deliveryAddress, deliveryPhone),
    [deliveryMode, deliveryAddress, deliveryPhone]
  );

  return {
    canPickupOnSite: listing.pickupOnSite,
    canDeliver: listing.deliveryAvailable,
    availableModes,
    isDeliveryValid: validation.ok,
    deliveryErrorMessage: validation.message,
  };
};
