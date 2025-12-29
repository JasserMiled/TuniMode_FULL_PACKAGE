import { useMemo } from "react";
import { Listing } from "@/src/models/Listing";
import {
  requiresColor,
  requiresSize,
  sanitizeOptions,
} from "@/src/offers/components/OfferModal/domain/offerRules";

export const useOfferVariantRules = (listing: Listing) => {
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
