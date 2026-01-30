import { useEffect, useMemo, useState } from "react";
import type { Listing } from "@/src/models/Listing";

const normalize = (value: string | null | undefined) =>
  value ? value.trim().toLowerCase() : null;

export function useVariantSelection(listing?: Listing) {
  const [selectedSize, setSelectedSize] = useState<string | null>(null);
  const [selectedColor, setSelectedColor] = useState<string | null>(null);

  const availableSizes = useMemo(
    () => listing?.sizes ?? [],
    [listing]
  );
  const hasSizes = availableSizes.length > 0;

  const availableColors = useMemo(() => {
    if (!listing) return [];

    if (!selectedSize) {
      return listing.colors ?? [];
    }

    const sizeKey = normalize(selectedSize);
    const colorsById = new Map<number, typeof listing.colors[number]>();

    listing.variants?.forEach((variant) => {
      if (normalize(variant.size) === sizeKey && variant.color) {
        colorsById.set(variant.color.id, variant.color);
      }
    });

    return Array.from(colorsById.values());
  }, [listing, selectedSize]);

  const selectedVariantId = useMemo(() => {
    if (!listing?.variants?.length) return null;
    const hasColors = (listing.colors ?? []).length > 0;
    if (hasSizes && hasColors && (!selectedSize || !selectedColor)) return null;
    if (hasSizes && !hasColors && !selectedSize) return null;
    if (!hasSizes && hasColors && !selectedColor) return null;

    const sizeKey = normalize(selectedSize);
    const match = listing.variants.find(
      (variant) => {
        const sizeMatches = hasSizes
          ? normalize(variant.size) === sizeKey
          : true;
        const colorMatches = hasColors
          ? variant.color?.id === Number(selectedColor)
          : true;
        return sizeMatches && colorMatches;
      }
    );

    return match?.id ?? null;
  }, [listing, selectedSize, selectedColor, hasSizes]);

  /**
   * ✅ Sélection par défaut (UNE SEULE SOURCE DE VÉRITÉ)
   */
  useEffect(() => {
    if (!listing) return;
    const hasColors = (listing.colors ?? []).length > 0;

    let nextSize = selectedSize;
    let nextColor = selectedColor;

    if (!nextSize && hasSizes) {
      nextSize = availableSizes[0];
    }

    if (!nextColor && hasColors && availableColors.length > 0) {
      nextColor = String(availableColors[0].id);
    }

    if (nextSize !== selectedSize) setSelectedSize(nextSize);
    if (nextColor !== selectedColor) setSelectedColor(nextColor);
  }, [
    listing,
    availableSizes,
    availableColors,
    selectedSize,
    selectedColor,
  ]);

  return {
    selectedSize,
    setSelectedSize,
    selectedColor,
    setSelectedColor,
    selectedVariantId,
    availableColors,
  };
}
