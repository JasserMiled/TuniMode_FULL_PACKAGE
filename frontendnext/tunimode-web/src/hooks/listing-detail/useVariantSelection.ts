import { useEffect, useMemo, useState } from "react";
import { Listing } from "@/src/models/Listing";

const normalizeOption = (value: string | null | undefined) => {
  if (value === null || value === undefined) return null;
  const normalized = String(value).trim().toLowerCase();
  return normalized.length ? normalized : null;
};

export const useVariantSelection = (listing: Listing | undefined) => {
  const [selectedSize, setSelectedSize] = useState<string | null>(null);
  const [selectedColor, setSelectedColor] = useState<string | null>(null);

  // Keep swatches aligned with size selection to avoid invalid combinations.
  const availableColors = useMemo(() => {
    if (!listing) return [];
    const variants = listing.variants ?? [];
    const normalizedSize = normalizeOption(selectedSize);

    if (!variants.length) return listing.colors ?? [];

    const colorSet = new Set<string>();

    variants.forEach((variant) => {
      const matchesSize =
        !normalizedSize || normalizeOption(variant.size) === normalizedSize;
      const normalizedColor = normalizeOption(variant.color);
      if (matchesSize && normalizedColor) {
        colorSet.add(normalizedColor);
      }
    });

    return (listing.colors ?? []).filter((color) =>
      colorSet.has(normalizeOption(color) ?? "")
    );
  }, [listing, selectedSize]);

  const selectedVariantId = useMemo(() => {
    const variants = listing?.variants ?? [];
    if (!variants.length) return null;

    const normalizedSize = normalizeOption(selectedSize);
    const normalizedColor = normalizeOption(selectedColor);

    const requiresSize = Boolean(listing?.sizes?.length);
    const requiresColor = Boolean(listing?.colors?.length);

    if (requiresSize && !normalizedSize) return null;
    if (requiresColor && !normalizedColor) return null;

    const match = variants.find((variant) => {
      const sizeMatch =
        !requiresSize || normalizeOption(variant.size) === normalizedSize;
      const colorMatch =
        !requiresColor || normalizeOption(variant.color) === normalizedColor;
      return sizeMatch && colorMatch;
    });

    return match?.id ?? null;
  }, [listing, selectedSize, selectedColor]);

  // Reset color whenever it becomes invalid for the chosen size.
  useEffect(() => {
    if (!selectedColor) return;
    const normalizedColor = normalizeOption(selectedColor);
    const isValid = availableColors.some(
      (color) => normalizeOption(color) === normalizedColor
    );

    if (!isValid) {
      setSelectedColor(null);
    }
  }, [availableColors, selectedColor]);

  const resetSelection = () => {
    setSelectedSize(null);
    setSelectedColor(null);
  };

  useEffect(() => {
    resetSelection();
  }, [listing?.id]);

  return {
    selectedSize,
    selectedColor,
    selectedVariantId,
    availableColors,
    setSelectedSize,
    setSelectedColor,
    resetSelection,
  };
};
