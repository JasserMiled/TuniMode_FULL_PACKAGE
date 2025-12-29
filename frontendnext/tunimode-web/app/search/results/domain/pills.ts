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
  { key: "condition", label: "État", active: false, disabled: true },
  { key: "colors", label: "Couleur", active: (filters.colors?.length ?? 0) > 0 },
  {
    key: "price",
    label: "Prix",
    active: filters.minPrice !== undefined || filters.maxPrice !== undefined,
  },
  { key: "city", label: "Ville", active: !!filters.cityId },
  { key: "sort", label: "Classer par", active: false, disabled: true },
];
