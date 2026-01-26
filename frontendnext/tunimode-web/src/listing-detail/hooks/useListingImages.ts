import { useEffect, useMemo, useState } from "react";
import type { Listing } from "@/src/models/Listing";
import {
  getActiveVariantImages,
  getBaseListingImages,
} from "@/src/listing-detail/domain/listingImages";

export const useListingImages = (
  listing: Listing | null | undefined,
  selectedVariantId: number | null
) => {
  const baseImages = useMemo(() => getBaseListingImages(listing), [listing]);

  const activeVariantImages = useMemo(
    () => getActiveVariantImages(listing, selectedVariantId, baseImages),
    [baseImages, listing, selectedVariantId]
  );

  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  useEffect(() => {
    setSelectedImage(activeVariantImages[0] ?? null);
  }, [activeVariantImages]);

  return {
    baseImages,
    activeVariantImages,
    selectedImage,
    setSelectedImage,
  };
};
