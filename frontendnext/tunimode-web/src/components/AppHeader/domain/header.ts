import type { SearchFilters } from "@/src/context/SearchContext";
import type { QuickFiltersSelection } from "@/src/filters/quick/domain/quickFilters";
import type { CartItem } from "@/src/models/CartItem";

export const buildSearchFilters = (
  query: string,
  lastSearch: SearchFilters,
  selection?: QuickFiltersSelection
): SearchFilters => {
  const trimmedQuery = query.trim();
  const baseFilters: SearchFilters = {
    ...lastSearch,
    query: trimmedQuery,
  };

  if (!selection) return baseFilters;

  return {
    ...baseFilters,
    cityIds: selection.cityId ? [selection.cityId] : [],
    minPrice: selection.minPrice ?? undefined,
    maxPrice: selection.maxPrice ?? undefined,
    categoryId: selection.categoryId ?? undefined,
    sizes: selection.sizes ?? [],
    colors: selection.colors ?? [],
    deliveryAvailable: selection.deliveryAvailable ?? undefined,
  };
};

export const normalizeQuickFilters = (
  lastSearch: SearchFilters
): QuickFiltersSelection => ({
  cityId: lastSearch.cityIds?.[0] ?? null,
  minPrice: lastSearch.minPrice ?? null,
  maxPrice: lastSearch.maxPrice ?? null,
  categoryId: lastSearch.categoryId ?? null,
  sizes: lastSearch.sizes ?? [],
  colors: lastSearch.colors ?? [],
  deliveryAvailable: lastSearch.deliveryAvailable ?? null,
});

export const computeCartCount = (cartItems: CartItem[]): number =>
  cartItems.reduce((sum, item) => sum + item.quantity, 0);
