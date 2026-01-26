import { useCallback, useState } from "react";

type UseListingUIStateParams = {
  activeVariantImages: string[];
  fallbackImageUrl: string | null;
  onSelectImage: (image: string | null) => void;
  selectedImage: string | null;
};

export const useListingUIState = ({
  activeVariantImages,
  fallbackImageUrl,
  onSelectImage,
  selectedImage,
}: UseListingUIStateParams) => {
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const [popupImage, setPopupImage] = useState<string | null>(null);
  const [showFullDescription, setShowFullDescription] = useState(false);

  const openLightbox = useCallback(
    (image?: string | null) => {
      const nextImage = image ?? activeVariantImages[0] ?? fallbackImageUrl ?? null;
      setPopupImage(nextImage);
      if (nextImage) {
        setIsLightboxOpen(true);
      }
    },
    [activeVariantImages, fallbackImageUrl]
  );

  const closeLightbox = useCallback(() => setIsLightboxOpen(false), []);

  const toggleDescription = useCallback(
    () => setShowFullDescription((value) => !value),
    []
  );

  return {
    isLightboxOpen,
    popupImage,
    openLightbox,
    closeLightbox,
    showFullDescription,
    toggleDescription,
    selectedImage,
    onSelectImage,
  };
};
