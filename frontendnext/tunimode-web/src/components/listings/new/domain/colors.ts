import type { Color } from "@/src/models/Color";
import type { ListingColorImageInput } from "@/src/components/listings/new/domain/listing";

export const resolveSelectedColor = (
  colors: number[],
  selectedColor: number | null
): number | null => {
  if (colors.length === 0) {
    return null;
  }

  if (selectedColor !== null && colors.includes(selectedColor)) {
    return selectedColor;
  }

  return colors[0] ?? null;
};

export const filterImagesByColors = (
  images: ListingColorImageInput[],
  colors: number[]
): ListingColorImageInput[] => {
  const colorSet = new Set(colors);

  return images.filter((image) => {
    if (image.color === null) {
      return colors.length === 0;
    }
    return colorSet.has(image.color);
  });
};

export const getSelectedColorLabel = (
  colorOptions: Color[],
  selectedColor: number | null
): string | null =>
  colorOptions.find((color) => color.id === selectedColor)?.name ?? null;
