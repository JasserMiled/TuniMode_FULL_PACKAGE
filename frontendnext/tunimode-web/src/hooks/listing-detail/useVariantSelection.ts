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
    if (!selectedSize || !selectedColor) return null;

    const sizeKey = normalize(selectedSize);
    const match = listing.variants.find(
      (variant) =>
        normalize(variant.size) === sizeKey &&
        variant.color?.id === Number(selectedColor)
    );

    return match?.id ?? null;
  }, [listing, selectedSize, selectedColor]);

  /**
   * ✅ Sélection par défaut (UNE SEULE SOURCE DE VÉRITÉ)
   */
  useEffect(() => {
    if (!listing) return;

    let nextSize = selectedSize;
    let nextColor = selectedColor;

    if (!nextSize && availableSizes.length > 0) {
      nextSize = availableSizes[0];
    }

    if (!nextColor && availableColors.length > 0) {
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
