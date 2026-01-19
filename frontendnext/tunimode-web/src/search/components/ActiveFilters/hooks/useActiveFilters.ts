"use client";

import { useMemo } from "react";

import type { SearchFilters } from "@/src/context/SearchContext";
import type { Color } from "@/src/models/Color";
import { useCategoryLabel } from "./useCategoryLabel";
import { useCityLabel } from "./useCityLabel";
import { useFilterFormatting } from "./useFilterFormatting";
import { buildFilterList, type ActiveFilterItem } from "../domain/filterLabels";

export const useActiveFilters = (
  filters: SearchFilters,
  colorOptions: Color[]
): ActiveFilterItem[] => {
  const categoryLabel = useCategoryLabel(filters.categoryId);
  const cityLabel = useCityLabel(filters.cityId);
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

  return useMemo(() => {
    const list = buildFilterList(filters, {
      category: categoryLabel,
      city: cityLabel,
      sizes: formattedSizes,
      colors: formattedColors,
      gender: formattedGender,
    });

    return list.map((item) => ({
      ...item,
      value: sanitizeValue(item.value),
    }));
  }, [
    categoryLabel,
    cityLabel,
    filters,
    formattedColors,
    formattedGender,
    formattedSizes,
    sanitizeValue,
  ]);
};
