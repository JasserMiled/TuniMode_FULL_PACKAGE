"use client";

import { useCallback, useState } from "react";
import { uploadImage } from "@/src/services/uploadService";
import type { ListingImageInput } from "@/src/components/listings/new/domain/listing";

const MAX_IMAGES = 10;

type UseListingImagesArgs = {
  images: ListingImageInput[];
  selectedVariantId: number | null;
  onChange: (images: ListingImageInput[]) => void;
};

const sortByOrder = (images: ListingImageInput[]) =>
  [...images].sort((a, b) => a.sort_order - b.sort_order);

const normalizeVariantSortOrder = (
  images: ListingImageInput[],
  variantId: number
) => {
  const otherImages = images.filter((image) => image.variant_id !== variantId);
  const variantImages = sortByOrder(
    images.filter((image) => image.variant_id === variantId)
  ).map((image, index) => ({
    ...image,
    sort_order: index,
  }));

  return [...otherImages, ...variantImages];
};

export const useListingImages = ({
  images,
  selectedVariantId,
  onChange,
}: UseListingImagesArgs) => {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const selectedImages =
    selectedVariantId === null
      ? []
      : sortByOrder(images.filter((image) => image.variant_id === selectedVariantId));

  const totalImagesCount = images.length;

  const handleImageUpload = useCallback(
    async (file: File) => {
      if (selectedVariantId === null) {
        setError("Sélectionnez d'abord une variante.");
        return;
      }

      if (totalImagesCount >= MAX_IMAGES) {
        setError("Vous pouvez ajouter jusqu'à 10 images maximum.");
        return;
      }

      setUploading(true);
      setError(null);

      try {
        const url = await uploadImage(file, "listing");
        const nextImages = normalizeVariantSortOrder(
          [
            ...images,
            {
              url,
              variant_id: selectedVariantId,
              sort_order: selectedImages.length,
            },
          ],
          selectedVariantId
        );
        if (nextImages.length <= MAX_IMAGES) {
          onChange(nextImages);
        }
        if (nextImages.length >= MAX_IMAGES) {
          setError("Limite de 10 images atteinte.");
        }
      } catch (uploadError) {
        const message =
          uploadError instanceof Error
            ? uploadError.message
            : "Impossible de téléverser l'image.";
        setError(message);
      } finally {
        setUploading(false);
      }
    },
    [images, onChange, selectedImages.length, selectedVariantId, totalImagesCount]
  );

  const handleRemoveImage = useCallback(
    (url: string) => {
      if (selectedVariantId === null) {
        return;
      }

      const filtered = images.filter(
        (image) => image.variant_id !== selectedVariantId || image.url !== url
      );
      onChange(normalizeVariantSortOrder(filtered, selectedVariantId));
    },
    [images, onChange, selectedVariantId]
  );

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  return {
    uploading,
    error,
    selectedImages,
    handleImageUpload,
    handleRemoveImage,
    clearError,
  };
};
