import type { SearchFilters } from "@/src/context/SearchContext";
import type { Category } from "@/src/models/Category";

export type ActiveFilterKey =
  | "query"
  | "city"
  | "price"
  | "category"
  | "sizes"
  | "colors"
  | "delivery"
  | "gender"
  | "condition"
  | "sort";

export type ActiveFilterItem = {
  key: ActiveFilterKey;
  label: string;
  value: string;
};

export type FilterLabelState = {
  value: string | null;
  loading: boolean;
  error: string | null;
};

export type FilterLabels = {
  category: FilterLabelState;
  city: FilterLabelState;
  sizes: string;
  colors: string;
  gender: string;
  condition: string;
  sort: string;
};

const matchesCategoryId = (value: number | string, targetId: number) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed === targetId;
};

export const findCategoryName = (tree: Category[], targetId: number): string | null => {
  for (const category of tree) {
    if (matchesCategoryId(category.id, targetId)) return category.name;
    const childName = findCategoryName(category.children ?? [], targetId);
    if (childName) return childName;
  }
  return null;
};

export const formatPriceRange = (minPrice?: number, maxPrice?: number): string | null => {
  if (minPrice !== undefined && maxPrice !== undefined) {
    return `${minPrice} – ${maxPrice} DT`;
  }
  if (minPrice !== undefined) return `≥ ${minPrice} DT`;
  if (maxPrice !== undefined) return `≤ ${maxPrice} DT`;
  return null;
};

export const formatBoolean = (value?: boolean): string | null => {
  if (value === undefined) return null;
  return value ? "Disponible" : "Non disponible";
};

export const normalizeQuery = (query?: string): string | null => {
  const trimmed = query?.trim();
  return trimmed ? trimmed : null;
};

export const buildFilterList = (
  filters: SearchFilters,
  labels: FilterLabels
): ActiveFilterItem[] => {
  const list: ActiveFilterItem[] = [];

  const normalizedQuery = normalizeQuery(filters.query);
  if (normalizedQuery) list.push({ key: "query", label: "Recherche", value: normalizedQuery });

  if (filters.cityId !== undefined && filters.cityId !== null) {
    const value = labels.city.loading
      ? "Chargement..."
      : labels.city.error ?? labels.city.value ?? `Ville #${filters.cityId}`;
    list.push({ key: "city", label: "Ville", value });
  }

  const price = formatPriceRange(filters.minPrice, filters.maxPrice);
  if (price) list.push({ key: "price", label: "Prix", value: price });

  if (filters.categoryId !== undefined && filters.categoryId !== null) {
    const value = labels.category.loading
      ? "Chargement..."
      : labels.category.error ?? labels.category.value ?? "Catégorie inconnue";
    list.push({ key: "category", label: "Catégorie", value });
  }

  if (filters.sizes?.length) {
    list.push({ key: "sizes", label: "Tailles", value: labels.sizes });
  }

  if (filters.colors?.length) {
    list.push({ key: "colors", label: "Couleurs", value: labels.colors });
  }

  const delivery = formatBoolean(filters.deliveryAvailable);
  if (delivery) list.push({ key: "delivery", label: "Livraison", value: delivery });

  if (filters.gender) {
    list.push({ key: "gender", label: "Genre", value: labels.gender });
  }

  if (filters.condition) {
    list.push({ key: "condition", label: "État", value: labels.condition });
  }

  if (filters.sort) {
    list.push({ key: "sort", label: "Tri", value: labels.sort });
  }

  return list;
};
