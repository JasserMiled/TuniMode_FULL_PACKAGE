import { useMemo } from "react";
import { Listing } from "@/src/models/Listing";
import {
  requiresColor,
  requiresSize,
  sanitizeOptions,
} from "@/src/orders/components/OrderModal/domain/orderRules";

export const useOrderVariantRules = (listing: Listing) => {
  const sanitizedSizes = useMemo(
    () => sanitizeOptions(listing.sizes ?? []),
    [listing.sizes]
  );
  const sanitizedColors = useMemo(
    () => sanitizeOptions(listing.colors ?? []),
    [listing.colors]
  );

  return {
    sanitizedSizes,
    sanitizedColors,
    requiresSize: requiresSize(listing),
    requiresColor: requiresColor(listing),
  };
};
