import { useEffect, useMemo, useState } from "react";
import { Listing } from "@/src/models/Listing";

export const useVariantSelection = (listing: Listing | undefined) => {
  const [selectedSize, setSelectedSize] = useState<string | null>(null);
  const [selectedColor, setSelectedColor] = useState<string | null>(null);

  const requiresSize = Boolean(listing?.sizes?.length);
  const requiresColor = Boolean(listing?.colors?.length);

  const selectedVariantId = useMemo(() => {
    const variants = listing?.variants ?? [];
    if (variants.length === 0) return null;
    if (requiresSize && !selectedSize) return null;
    if (requiresColor && !selectedColor) return null;

    const match = variants.find((variant) => {
      const sizeMatch = !requiresSize || variant.size === selectedSize;
      const colorMatch = !requiresColor || variant.color === selectedColor;
      return sizeMatch && colorMatch;
    });

    return match?.id ?? null;
  }, [listing?.variants, requiresSize, requiresColor, selectedSize, selectedColor]);

  const resetSelection = () => {
    setSelectedSize(null);
    setSelectedColor(null);
  };

  useEffect(() => {
    resetSelection();
  }, [listing?.id]);

  return {
    selectedSize,
    setSelectedSize,
    selectedColor,
    setSelectedColor,
    selectedVariantId,
    requiresSize,
    requiresColor,
    resetSelection,
  };
};
