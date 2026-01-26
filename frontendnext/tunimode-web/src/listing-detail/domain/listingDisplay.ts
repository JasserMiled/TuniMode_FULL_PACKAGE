import { sanitizeList, sanitizeText } from "@/src/utils/sanitize";
import type { Listing } from "@/src/models/Listing";

export type SafeListingDisplayValues = {
  safeTitle: string;
  safeDescription: string;
  safeReference: string;
  safeCondition: string;
  safeSizes: string;
  safeColors: string;
  safeGender: string;
  safeCity: string;
};

export const getSafeListingDisplayValues = (
  listing: Listing
): SafeListingDisplayValues => {
  return {
    safeTitle: sanitizeText(listing.title),
    safeDescription: sanitizeText(listing.description),
    safeReference: sanitizeText(listing.referenceCode),
    safeCondition: sanitizeText(listing.condition),
    safeSizes: sanitizeList(listing.sizes, " / "),
    safeColors: sanitizeList(
      (listing.colors ?? []).map((color) => color.name)
    ),
    safeGender: sanitizeText(listing.gender),
    safeCity: sanitizeText(listing.city),
  };
};
