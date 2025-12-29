import { useEffect, useMemo, useState } from "react";
import { Listing } from "@/src/models/Listing";

export const useVariantSelection = (listing: Listing | undefined) => {
  const [selectedSize, setSelectedSize] = useState<string | null>(null);
  const [selectedColor, setSelectedColor] = useState<string | null>(null);

  const requiresSize = Boolean(listing?.sizes?.length);
  const requiresColor = Boolean(listing?.colors?.length);

  const normalizeOption = (value: string | null | undefined) => {
    if (value === null || value === undefined) return null;
    const normalized = String(value).trim().toLowerCase();
    return normalized.length ? normalized : null;
  };

  const selectedVariantId = useMemo(() => {
    const variants = listing?.variants ?? [];
    if (variants.length === 0) return null;
    const normalizedSize = normalizeOption(selectedSize);
    const normalizedColor = normalizeOption(selectedColor);
    if (requiresSize && !normalizedSize) return null;
    if (requiresColor && !normalizedColor) return null;

    const match = variants.find((variant) => {
      const sizeMatch =
        !requiresSize ||
        normalizeOption(variant.size) === normalizedSize;
      const colorMatch =
        !requiresColor ||
        normalizeOption(variant.color) === normalizedColor;
      return sizeMatch && colorMatch;
    });

    return match?.id ?? null;
  }, [
    listing?.variants,
    requiresSize,
    requiresColor,
    selectedSize,
    selectedColor,
  ]);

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
