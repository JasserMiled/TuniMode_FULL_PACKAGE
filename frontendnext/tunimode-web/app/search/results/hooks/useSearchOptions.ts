"use client";

import { useEffect, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import type { SearchFilters } from "@/src/context/SearchContext";
import { listingsClient, type CityNode } from "@/src/services/listingsClient";
import type { Color } from "@/src/models/Color";
import { flattenCityTree } from "@/src/utils/cityTree";
import { normalizeFilters } from "../domain/filters";

const areFiltersEqual = (left: SearchFilters, right: SearchFilters) =>
  JSON.stringify(left) === JSON.stringify(right);

type UseSearchOptionsParams = {
  filters: SearchFilters;
  onNormalize: (filters: SearchFilters) => void;
};

export const useSearchOptions = ({ filters, onNormalize }: UseSearchOptionsParams) => {
  const colorsQuery = useQuery<Color[]>({
    queryKey: ["search", "colors"],
    queryFn: () => listingsClient.fetchColors(),
  });

  const citiesQuery = useQuery<CityNode[]>({
    queryKey: ["search", "cities"],
    queryFn: () => listingsClient.fetchCities(),
  });

  const sizesQuery = useQuery<string[]>({
    queryKey: ["search", "sizes", filters.categoryId],
    queryFn: () => listingsClient.fetchSizesForCategory(filters.categoryId as number),
    enabled: Boolean(filters.categoryId),
  });

  const colorOptions = colorsQuery.data ?? [];
  const cityOptions = citiesQuery.data ?? [];
  const flattenedCities = useMemo(() => flattenCityTree(cityOptions), [cityOptions]);
  const sizeOptions = filters.categoryId ? sizesQuery.data ?? [] : [];

  const normalizedFilters = useMemo(() => {
    return normalizeFilters(filters, {
      availableColors: colorsQuery.isSuccess
        ? colorOptions.map((option) => option.id)
        : undefined,
      availableSizes:
        filters.categoryId && sizesQuery.isSuccess ? sizeOptions : undefined,
      availableCityIds: citiesQuery.isSuccess
        ? flattenedCities.map((option) => option.id)
        : undefined,
    });
  }, [
    filters,
    colorOptions,
    sizeOptions,
    flattenedCities,
    colorsQuery.isSuccess,
    sizesQuery.isSuccess,
    citiesQuery.isSuccess,
  ]);

  useEffect(() => {
    if (!areFiltersEqual(filters, normalizedFilters)) {
      onNormalize(normalizedFilters);
    }
  }, [filters, normalizedFilters, onNormalize]);

  return {
    colorOptions,
    cityOptions,
    sizeOptions,
    colorsLoading: colorsQuery.isLoading,
    colorsError: colorsQuery.isError
      ? "Impossible de charger les couleurs disponibles."
      : null,
    citiesLoading: citiesQuery.isLoading,
    citiesError: citiesQuery.isError ? "Impossible de charger les villes." : null,
    sizesLoading: sizesQuery.isLoading,
    sizesError: sizesQuery.isError
      ? "Impossible de charger les tailles pour cette catégorie."
      : null,
  };
};
