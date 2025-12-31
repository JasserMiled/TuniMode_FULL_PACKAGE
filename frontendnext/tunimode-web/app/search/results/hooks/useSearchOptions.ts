"use client";

import { useEffect, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import type { SearchFilters } from "@/src/context/SearchContext";
import { listingsClient, type CityOption } from "@/src/services/listingsClient";
import type { Color } from "@/src/models/Color";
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

  const citiesQuery = useQuery<CityOption[]>({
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
  const sizeOptions = filters.categoryId ? sizesQuery.data ?? [] : [];

  const normalizedFilters = useMemo(() => {
    return normalizeFilters(filters, {
      availableColors: colorOptions.map((option) => option.id),
      availableSizes: sizeOptions,
      availableCityIds: cityOptions.map((option) => option.id),
    });
  }, [filters, colorOptions, sizeOptions, cityOptions]);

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
