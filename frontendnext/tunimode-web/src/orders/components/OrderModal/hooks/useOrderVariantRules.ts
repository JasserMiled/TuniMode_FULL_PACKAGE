import { Listing } from "@/src/models/Listing";
import { useListingVariantRules } from "@/src/hooks/useListingVariantRules";

export const useOrderVariantRules = (listing: Listing) =>
  useListingVariantRules(listing);
