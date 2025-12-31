import { useMemo } from "react";
import { Listing } from "@/src/models/Listing";
import {
  requiresColor,
  requiresSize,
  sanitizeOptions,
} from "@/src/domain/listingRules";
import { sanitizeColorOptions } from "@/src/domain/colorOptions";

export const useListingVariantRules = (listing: Listing) => {
  const sanitizedSizes = useMemo(
    () => sanitizeOptions(listing.sizes ?? []),
    [listing.sizes]
  );
  const sanitizedColors = useMemo(
    () => sanitizeColorOptions(listing.colors ?? []),
    [listing.colors]
  );

  return {
    sanitizedSizes,
    sanitizedColors,
    requiresSize: requiresSize(listing),
    requiresColor: requiresColor(listing),
  };
};
