import { Listing } from "@/src/models/Listing";
import { useListingVariantRules } from "@/src/hooks/useListingVariantRules";

export const useOfferVariantRules = (listing: Listing) =>
  useListingVariantRules(listing);
