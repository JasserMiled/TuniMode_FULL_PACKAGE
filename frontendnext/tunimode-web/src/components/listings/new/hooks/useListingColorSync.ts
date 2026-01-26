"use client";

import { useEffect, useMemo } from "react";
import type { Color } from "@/src/models/Color";
import type { ListingColorImageInput } from "@/src/components/listings/new/domain/listing";
import {
  filterImagesByColors,
  getSelectedColorLabel,
  resolveSelectedColor,
} from "@/src/components/listings/new/domain/colors";

type UseListingColorSyncArgs = {
  colors: number[];
  selectedColor: number | null;
  images: ListingColorImageInput[];
  colorOptions: Color[];
  onSelectedColorChange: (color: number | null) => void;
  onImagesChange: (images: ListingColorImageInput[]) => void;
};

export const useListingColorSync = ({
  colors,
  selectedColor,
  images,
  colorOptions,
  onSelectedColorChange,
  onImagesChange,
}: UseListingColorSyncArgs) => {
  useEffect(() => {
    const resolved = resolveSelectedColor(colors, selectedColor);
    if (resolved !== selectedColor) {
      onSelectedColorChange(resolved);
    }
  }, [colors, onSelectedColorChange, selectedColor]);

  useEffect(() => {
    const filtered = filterImagesByColors(images, colors);
    if (filtered.length !== images.length) {
      onImagesChange(filtered);
    }
  }, [colors, images, onImagesChange]);

  const selectedColors = useMemo(
    () => colorOptions.filter((color) => colors.includes(color.id)),
    [colorOptions, colors]
  );

  const selectedColorLabel = useMemo(
    () => getSelectedColorLabel(colorOptions, selectedColor),
    [colorOptions, selectedColor]
  );

  return {
    selectedColors,
    selectedColorLabel,
  };
};
