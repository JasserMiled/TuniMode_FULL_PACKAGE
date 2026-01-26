import type { Listing } from "@/src/models/Listing";

export const getBaseListingImages = (listing?: Listing | null): string[] => {
  if (!listing) return [];
  if (listing.imageUrls?.length) return listing.imageUrls;
  return listing.imageUrl ? [listing.imageUrl] : [];
};

export const getActiveVariantImages = (
  listing: Listing | null | undefined,
  selectedVariantId: number | null,
  baseImages: string[]
): string[] => {
  if (!listing) return [];
  const variant = listing.variants?.find(
    (entry) => entry.id === selectedVariantId
  );
  return variant?.images?.length ? variant.images : baseImages;
};
