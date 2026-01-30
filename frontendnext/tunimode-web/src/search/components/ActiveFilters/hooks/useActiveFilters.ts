"use client";

import { useMemo } from "react";

import type { SearchFilters } from "@/src/context/SearchContext";
import type { Color } from "@/src/models/Color";
import { useCategoryLabel } from "./useCategoryLabel";
import { useCityLabels } from "./useCityLabel";
import { useFilterFormatting } from "./useFilterFormatting";
import { buildFilterList, type ActiveFilterItem } from "../domain/filterLabels";

export const useActiveFilters = (
  filters: SearchFilters,
  colorOptions: Color[]
): ActiveFilterItem[] => {
  const categoryLabel = useCategoryLabel(filters.categoryId);
  const cityLabel = useCityLabels(filters.cityIds ?? []);
  const { formatText, formatList, sanitizeValue } = useFilterFormatting();
  const colorLabelById = useMemo(
    () =>
      new Map<number, string>(
        colorOptions.map((option) => [option.id, option.name])
      ),
    [colorOptions]
  );

  const formattedSizes = useMemo(
    () => (filters.sizes?.length ? formatList(filters.sizes) : ""),
    [filters.sizes, formatList]
  );

  const formattedColors = useMemo(
    () =>
      filters.colors?.length
        ? formatList(
            filters.colors.map(
              (color) => colorLabelById.get(color) ?? String(color)
            )
          )
        : "",
    [filters.colors, formatList, colorLabelById]
  );

  const formattedGender = useMemo(
    () => (filters.gender ? formatText(filters.gender) : ""),
    [filters.gender, formatText]
  );

  const formattedCondition = useMemo(() => {
    if (!filters.conditions?.length) return "";
    const labels: Record<string, string> = {
      neuf: "Neuf",
      "comme neuf": "Comme neuf",
      "bon etat": "Bon état",
      usage: "Usagé",
    };
    return formatList(
      filters.conditions.map((condition) => labels[condition] ?? formatText(condition))
    );
  }, [filters.conditions, formatList, formatText]);

  const formattedCities = useMemo(() => {
    if (!filters.cityIds?.length) return "";
    if (cityLabel.loading) return "Chargement...";
    const list = cityLabel.values.length
      ? cityLabel.values
      : filters.cityIds.map((cityId) => `Ville #${cityId}`);
    return formatList(list);
  }, [cityLabel.loading, cityLabel.values, filters.cityIds, formatList]);

  const formattedSort = useMemo(() => {
    if (!filters.sort) return "";
    return filters.sort === "price_asc" ? "Prix croissant" : "Prix décroissant";
  }, [filters.sort]);

  return useMemo(() => {
    const list = buildFilterList(filters, {
      category: categoryLabel,
      city: cityLabel.error ? cityLabel.error : formattedCities,
      sizes: formattedSizes,
      colors: formattedColors,
      gender: formattedGender,
      condition: formattedCondition,
      sort: formattedSort,
    });

    return list.map((item) => ({
      ...item,
      value: sanitizeValue(item.value),
    }));
  }, [
    categoryLabel,
    cityLabel.error,
    filters,
    formattedColors,
    formattedCondition,
    formattedCities,
    formattedGender,
    formattedSizes,
    formattedSort,
    sanitizeValue,
  ]);
};
