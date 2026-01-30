import type { SearchFilters } from "@/src/context/SearchContext";

export type FilterKey =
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

export type FilterPillKey = FilterKey;

export type SearchApiParams = {
  query?: string;
  gender?: string;
  cityIds?: number[];
  minPrice?: number;
  maxPrice?: number;
  categoryId?: number;
  sizes?: string[];
  colors?: number[];
  deliveryAvailable?: boolean;
  conditions?: string[];
  sort?: "price_asc" | "price_desc";
};

export type NormalizeFilterOptions = {
  availableColors?: number[];
  availableSizes?: string[];
  availableCityIds?: number[];
};

export const normalizeFilters = (
  filters: SearchFilters,
  options: NormalizeFilterOptions = {}
): SearchFilters => {
  const next: SearchFilters = { ...filters };

  if (filters.categoryId === undefined || filters.categoryId === null) {
    if (filters.sizes?.length) {
      next.sizes = [];
    }
  } else if (options.availableSizes) {
    const validSizes = filters.sizes?.filter((size) =>
      options.availableSizes?.includes(size)
    );
    next.sizes = validSizes ?? [];
  }

  if (options.availableColors) {
    next.colors =
      filters.colors?.filter((color) => options.availableColors?.includes(color)) ??
      [];
  }

  if (options.availableCityIds && filters.cityIds?.length) {
    next.cityIds = filters.cityIds.filter((cityId) =>
      options.availableCityIds?.includes(cityId)
    );
  }

  return next;
};

export const removeFilter = (filters: SearchFilters, key: FilterKey): SearchFilters => {
  const next: SearchFilters = { ...filters };

  switch (key) {
    case "query":
      next.query = "";
      break;
    case "city":
      next.cityIds = [];
      break;
    case "price":
      next.minPrice = undefined;
      next.maxPrice = undefined;
      break;
    case "category":
      next.categoryId = undefined;
      break;
    case "sizes":
      next.sizes = [];
      break;
    case "colors":
      next.colors = [];
      break;
    case "delivery":
      next.deliveryAvailable = undefined;
      break;
    case "gender":
      next.gender = undefined;
      break;
    case "condition":
      next.conditions = [];
      break;
    case "sort":
      next.sort = undefined;
      break;
    default:
      break;
  }

  return next;
};

export const buildApiParams = (filters: SearchFilters): SearchApiParams => ({
  query: filters.query?.trim() || undefined,
  gender: filters.gender ?? undefined,
  cityIds: filters.cityIds?.length ? filters.cityIds : undefined,
  minPrice: filters.minPrice ?? undefined,
  maxPrice: filters.maxPrice ?? undefined,
  categoryId: filters.categoryId ?? undefined,
  sizes: filters.sizes?.length ? filters.sizes : undefined,
  colors: filters.colors?.length ? filters.colors : undefined,
  deliveryAvailable: filters.deliveryAvailable ?? undefined,
  conditions: filters.conditions?.length ? filters.conditions : undefined,
  sort: filters.sort ?? undefined,
});

export const buildResultsUrl = (filters: SearchFilters) => {
  const params = new URLSearchParams();

  if (filters.query?.trim()) params.set("q", filters.query.trim());
  if (filters.cityIds?.length) params.set("city_id", filters.cityIds.join(","));
  if (filters.minPrice !== undefined) params.set("min_price", String(filters.minPrice));
  if (filters.maxPrice !== undefined) params.set("max_price", String(filters.maxPrice));
  if (filters.categoryId !== undefined)
    params.set("category_id", String(filters.categoryId));
  if (filters.sizes?.length) params.set("sizes", filters.sizes.join(","));
  if (filters.colors?.length) params.set("colors", filters.colors.join(","));
  if (filters.deliveryAvailable !== undefined)
    params.set("delivery_available", String(filters.deliveryAvailable));
  if (filters.conditions?.length) params.set("condition", filters.conditions.join(","));
  if (filters.sort) params.set("sort", filters.sort);

  const qs = params.toString();
  return qs ? `/search/results?${qs}` : "/search/results";
};
