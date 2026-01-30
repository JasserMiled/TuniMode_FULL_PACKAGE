export type QuickFiltersSelection = {
  cityIds?: number[];
  minPrice?: number | null;
  maxPrice?: number | null;
  categoryId?: number | null;
  sizes: string[];
  colors: number[];
  deliveryAvailable?: boolean | null;
};

export type QuickFiltersFormValues = {
  cityIds: number[];
  minPrice: string;
  maxPrice: string;
  categoryId: number | null;
  sizes: string[];
  colors: number[];
  deliveryAvailable: boolean | null;
};

const parsePrice = (value: string): number | null => {
  const trimmed = value.trim();
  if (!trimmed) return null;
  const parsed = Number(trimmed);
  return Number.isFinite(parsed) ? parsed : null;
};

export const normalizeSelection = (
  values: QuickFiltersFormValues
): QuickFiltersSelection => ({
  cityIds: values.cityIds ?? [],
  minPrice: parsePrice(values.minPrice),
  maxPrice: parsePrice(values.maxPrice),
  categoryId: values.categoryId ?? null,
  sizes: values.sizes,
  colors: values.colors,
  deliveryAvailable: values.deliveryAvailable ?? null,
});

export const getValidationError = (
  values: QuickFiltersFormValues
): string | null => {
  const min = parsePrice(values.minPrice);
  const max = parsePrice(values.maxPrice);

  if (min !== null && max !== null && min > max) {
    return "Le prix minimum doit être inférieur ou égal au prix maximum.";
  }

  return null;
};
