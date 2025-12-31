"use client";

import { useCallback, useState } from "react";
import { uploadImage } from "@/src/services/uploadService";
import type { ListingColorImageInput } from "@/src/components/listings/new/domain/listing";

const MAX_IMAGES = 10;

type UseListingImagesArgs = {
  images: ListingColorImageInput[];
  selectedColor: string | null;
  onChange: (images: ListingColorImageInput[]) => void;
};

const sortByOrder = (images: ListingColorImageInput[]) =>
  [...images].sort((a, b) => a.sort_order - b.sort_order);

const normalizeColorSortOrder = (
  images: ListingColorImageInput[],
  color: string | null
) => {
  const otherImages = images.filter((image) => image.color !== color);
  const colorImages = sortByOrder(
    images.filter((image) => image.color === color)
  ).map((image, index) => ({
    ...image,
    sort_order: index,
  }));

  return [...otherImages, ...colorImages];
};

export const useListingImages = ({
  images,
  selectedColor,
  onChange,
}: UseListingImagesArgs) => {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const selectedImages =
    selectedColor === null
      ? []
      : sortByOrder(images.filter((image) => image.color === selectedColor));

  const totalImagesCount = images.length;

  const handleImageUpload = useCallback(
    async (file: File) => {
      if (selectedColor === null) {
        setError("Sélectionnez d'abord une couleur.");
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
        const nextImages = normalizeColorSortOrder(
          [
            ...images,
            {
              url,
              color: selectedColor,
              sort_order: selectedImages.length,
            },
          ],
          selectedColor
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
    [images, onChange, selectedImages.length, selectedColor, totalImagesCount]
  );

  const handleRemoveImage = useCallback(
    (url: string) => {
      if (selectedColor === null) {
        return;
      }

      const filtered = images.filter(
        (image) => image.color !== selectedColor || image.url !== url
      );
      onChange(normalizeColorSortOrder(filtered, selectedColor));
    },
    [images, onChange, selectedColor]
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
