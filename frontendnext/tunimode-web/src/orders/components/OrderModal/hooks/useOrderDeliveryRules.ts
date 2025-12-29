import { useMemo } from "react";
import { Listing } from "@/src/models/Listing";
import {
  getAvailableDeliveryModes,
  validateDelivery,
} from "@/src/orders/components/OrderModal/domain/orderRules";

export const useOrderDeliveryRules = (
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
