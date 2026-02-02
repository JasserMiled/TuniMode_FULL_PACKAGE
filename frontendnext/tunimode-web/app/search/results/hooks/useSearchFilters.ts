"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { SearchFilters, useSearch } from "@/src/context/SearchContext";

const toNumber = (value: string | null): number | undefined => {
  if (value === null || value === "") return undefined;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : undefined;
};

const toList = (value: string | null, fallback: string[] = []) => {
  if (!value) return fallback;
  return value
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
};

const toNumberList = (value: string | null, fallback: number[] = []) => {
  if (!value) return fallback;
  return value
    .split(",")
    .map((item) => item.trim())
    .map((item) => Number(item))
    .filter((item) => Number.isFinite(item));
};

const filtersFromParams = (
  params: URLSearchParams,
  fallback: SearchFilters
): SearchFilters => {
  const queryParam = params.get("query") ?? params.get("q") ?? fallback.query ?? "";
  const minPrice = toNumber(params.get("min_price") ?? params.get("minPrice"));
  const maxPrice = toNumber(params.get("max_price") ?? params.get("maxPrice"));
  const categoryId = toNumber(params.get("category_id") ?? params.get("categoryId"));
  const cityIds = toNumberList(
    params.get("city_id") ?? params.get("cityId") ?? params.get("city_ids")
  );
  const sizes = toList(params.get("sizes"), fallback.sizes ?? []);
  const colors = toNumberList(params.get("colors"), fallback.colors ?? []);
  const deliveryParam = params.get("delivery_available") ?? params.get("delivery");
  const deliveryAvailable =
    deliveryParam === null ? fallback.deliveryAvailable : deliveryParam === "true";
  const conditions = toList(params.get("condition"), fallback.conditions ?? []);
  const sort = params.get("sort") ?? fallback.sort;

  return {
    query: queryParam ?? "",
    cityIds: cityIds.length ? cityIds : fallback.cityIds ?? [],
    minPrice: minPrice ?? fallback.minPrice,
    maxPrice: maxPrice ?? fallback.maxPrice,
    categoryId: categoryId ?? fallback.categoryId,
    sizes,
    colors,
    deliveryAvailable,
    conditions,
    sort: sort === "price_asc" || sort === "price_desc" ? sort : fallback.sort,
  };
};

const areFiltersEqual = (left: SearchFilters, right: SearchFilters) =>
  JSON.stringify(left) === JSON.stringify(right);

export const useSearchFilters = () => {
  const params = useSearchParams();
  const { setSearch, lastSearch } = useSearch();
  const lastSearchRef = useRef(lastSearch);
  const paramsString = params.toString();

  useEffect(() => {
    lastSearchRef.current = lastSearch;
  }, [lastSearch]);

  const buildFilters = useCallback(
    () => filtersFromParams(params, lastSearchRef.current),
    [paramsString]
  );

  const [filters, setFilters] = useState<SearchFilters>(buildFilters);

  useEffect(() => {
    const nextFilters = buildFilters();
    setFilters((prev) => (areFiltersEqual(prev, nextFilters) ? prev : nextFilters));
  }, [buildFilters]);

  useEffect(() => {
    setSearch(filters);
  }, [filters, setSearch]);

  const updateFilters = useCallback((updates: Partial<SearchFilters>) => {
    setFilters((prev) => ({ ...prev, ...updates }));
  }, []);

  const clearFilters = useCallback(
    (preserveQuery = true) => {
      const next: SearchFilters = { query: preserveQuery ? filters.query ?? "" : "" };
      setFilters(next);
      lastSearchRef.current = next;
      setSearch(next);
      return next;
    },
    [filters.query, setSearch]
  );

  return {
    filters,
    setFilters,
    updateFilters,
    clearFilters,
  };
};
