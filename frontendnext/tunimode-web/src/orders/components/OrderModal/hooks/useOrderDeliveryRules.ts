import { Listing } from "@/src/models/Listing";
import { useListingDeliveryRules } from "@/src/hooks/useListingDeliveryRules";

export const useOrderDeliveryRules = (
  listing: Listing,
  deliveryMode: "retrait" | "livraison" | "",
  deliveryAddress: string,
  deliveryPhone: string
) =>
  useListingDeliveryRules(
    listing,
    deliveryMode,
    deliveryAddress,
    deliveryPhone
  );
