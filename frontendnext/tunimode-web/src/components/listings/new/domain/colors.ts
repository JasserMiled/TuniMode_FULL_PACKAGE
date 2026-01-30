import type { Color } from "@/src/models/Color";
import type { ListingColorImageInput } from "@/src/components/listings/new/domain/listing";

export const resolveSelectedColor = (
  colors: number[],
  selectedColor: number | null
): number | null => {
  const normalizedColors = colors
    .map((color) => Number(color))
    .filter((color) => Number.isFinite(color));
  const normalizedSelected =
    selectedColor === null ? null : Number(selectedColor);

  if (normalizedColors.length === 0) {
    return null;
  }

  if (
    normalizedSelected !== null &&
    normalizedColors.includes(normalizedSelected)
  ) {
    return normalizedSelected;
  }

  return normalizedColors[0] ?? null;
};

export const filterImagesByColors = (
  images: ListingColorImageInput[],
  colors: number[]
): ListingColorImageInput[] => {
  const colorSet = new Set(
    colors.map((color) => Number(color)).filter((color) => Number.isFinite(color))
  );

  return images.filter((image) => {
    if (image.color === null) {
      return colors.length === 0;
    }
    return colorSet.has(Number(image.color));
  });
};

export const getSelectedColorLabel = (
  colorOptions: Color[],
  selectedColor: number | null
): string | null =>
  colorOptions.find(
    (color) => color.id === (selectedColor === null ? null : Number(selectedColor))
  )?.name ?? null;
