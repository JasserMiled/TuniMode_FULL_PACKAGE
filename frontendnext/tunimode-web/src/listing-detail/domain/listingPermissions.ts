import type { Listing } from "@/src/models/Listing";
import type { User } from "@/src/models/User";

export const getUnitPrice = (price?: number | null) => {
  const parsed = Number(price ?? 0);
  return Number.isFinite(parsed) ? parsed : 0;
};

export const getRoleFlags = (user?: User | null) => {
  return {
    isClient: user?.role === "client",
    isSeller: user?.role === "seller",
  };
};

export const isListingOwner = (
  user?: User | null,
  listing?: Listing | null
) => {
  return Boolean(
    user &&
      ((listing?.sellerId && listing.sellerId === user.sellerId) ||
        (listing?.userId && listing.userId === user.id))
  );
};

export const isListingActive = (listing?: Listing | null) => {
  return listing?.status ? listing.status === "active" : true;
};

export const isListingCommandable = (
  listing: Listing | null | undefined,
  unitPrice: number
) => {
  return Boolean(listing && isListingActive(listing) && !listing.isDeleted && unitPrice > 0);
};

export const hasVariantOptions = (listing?: Listing | null) => {
  return Boolean(listing?.variants?.length);
};

export const hasValidVariantSelection = (
  listing: Listing | null | undefined,
  selectedVariantId: number | null
) => {
  return !hasVariantOptions(listing) || Boolean(selectedVariantId);
};
