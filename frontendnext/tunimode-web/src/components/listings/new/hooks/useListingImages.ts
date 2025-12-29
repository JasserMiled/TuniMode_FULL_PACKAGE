"use client";

import { useCallback, useState } from "react";
import { uploadImage } from "@/src/services/uploadService";

const MAX_IMAGES = 10;

type UseListingImagesArgs = {
  imageUrls: string[];
  onChange: (urls: string[]) => void;
};

export const useListingImages = ({ imageUrls, onChange }: UseListingImagesArgs) => {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleImageUpload = useCallback(
    async (file: File) => {
      if (imageUrls.length >= MAX_IMAGES) {
        setError("Vous pouvez ajouter jusqu'à 10 images maximum.");
        return;
      }

      setUploading(true);
      setError(null);

      try {
        const url = await uploadImage(file, "listing");
        const updated = [...imageUrls, url];
        if (updated.length <= MAX_IMAGES) {
          onChange(updated);
        }
        if (updated.length >= MAX_IMAGES) {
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
    [imageUrls, onChange]
  );

  const handleRemoveImage = useCallback(
    (url: string) => {
      onChange(imageUrls.filter((img) => img !== url));
    },
    [imageUrls, onChange]
  );

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  return {
    uploading,
    error,
    handleImageUpload,
    handleRemoveImage,
    clearError,
  };
};
