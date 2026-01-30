import type { SearchFilters } from "@/src/context/SearchContext";
import type { FilterPillKey } from "./filters";

export type FilterPill = {
  key: FilterPillKey;
  label: string;
  active: boolean;
  disabled?: boolean;
};

export const buildFilterPills = (filters: SearchFilters): FilterPill[] => [
  { key: "category", label: "Catégorie", active: !!filters.categoryId },
  { key: "sizes", label: "Taille", active: (filters.sizes?.length ?? 0) > 0 },
  {
    key: "condition",
    label: "État",
    active: (filters.conditions?.length ?? 0) > 0,
  },
  { key: "colors", label: "Couleur", active: (filters.colors?.length ?? 0) > 0 },
  {
    key: "price",
    label: "Prix",
    active: filters.minPrice !== undefined || filters.maxPrice !== undefined,
  },
  { key: "city", label: "Ville", active: (filters.cityIds?.length ?? 0) > 0 },
  { key: "sort", label: "Classer par", active: Boolean(filters.sort) },
];
