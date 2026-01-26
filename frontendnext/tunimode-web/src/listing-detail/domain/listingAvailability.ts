import type { Listing } from "@/src/models/Listing";

export const isListingUnavailableForUser = (
  listing: Listing | null | undefined,
  isOwner: boolean
) => {
  return Boolean(listing?.isDeleted && !isOwner);
};

export const getActiveListingCount = (
  activeSellerListingsCount: number,
  isListingActive: boolean,
  isListingDeleted: boolean
) => {
  return activeSellerListingsCount + (isListingActive && !isListingDeleted ? 1 : 0);
};

export const shouldShowSellerListings = (
  activeListingCount: number,
  activeSellerListingsCount: number
) => {
  return activeListingCount >= 2 && activeSellerListingsCount > 0;
};
