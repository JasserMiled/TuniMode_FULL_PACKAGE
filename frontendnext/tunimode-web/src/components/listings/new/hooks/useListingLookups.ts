"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { listingsClient, type CityNode } from "@/src/services/listingsClient";
import type { Color } from "@/src/models/Color";
import { flattenCityTree } from "@/src/utils/cityTree";

const normalizeSelection = (selected: string[], options: string[]) =>
  selected.filter((value) => options.includes(value));

const normalizeColorSelection = (selected: number[], options: Color[]) =>
  selected.filter((value) => options.some((option) => option.id === value));

type UseListingLookupsArgs = {
  open: boolean;
  categoryId: number | null;
  colors: number[];
  sizes: string[];
  cityId: number | null;
  listingCityName?: string | null;
  onColorsChange: (colors: number[]) => void;
  onSizesChange: (sizes: string[]) => void;
  onCityIdChange: (cityId: number | null) => void;
};

export const useListingLookups = ({
  open,
  categoryId,
  colors,
  sizes,
  cityId,
  listingCityName,
  onColorsChange,
  onSizesChange,
  onCityIdChange,
}: UseListingLookupsArgs) => {
  const [cityOptions, setCityOptions] = useState<CityNode[]>([]);
  const [colorOptions, setColorOptions] = useState<Color[]>([]);
  const [sizeOptions, setSizeOptions] = useState<string[]>([]);

  const [citiesLoading, setCitiesLoading] = useState(false);
  const [colorsLoading, setColorsLoading] = useState(false);
  const [sizesLoading, setSizesLoading] = useState(false);

  const [citiesError, setCitiesError] = useState<string | null>(null);
  const [colorsError, setColorsError] = useState<string | null>(null);
  const [sizesError, setSizesError] = useState<string | null>(null);

  const [sizesLoadedCategoryId, setSizesLoadedCategoryId] = useState<number | null>(null);

  /* -------------------- Cities -------------------- */

  useEffect(() => {
    if (!open || cityOptions.length > 0) return;

    setCitiesLoading(true);
    setCitiesError(null);

    listingsClient
      .fetchCities()
      .then(setCityOptions)
      .catch(() => setCitiesError("Impossible de charger les villes."))
      .finally(() => setCitiesLoading(false));
  }, [open, cityOptions.length]);

  /* -------------------- Colors -------------------- */

  useEffect(() => {
    if (!open || colorOptions.length > 0) return;

    setColorsLoading(true);
    setColorsError(null);

    listingsClient
      .fetchColors()
      .then((data) => {
        setColorOptions(data);
        onColorsChange(normalizeColorSelection(colors, data));
      })
      .catch(() => setColorsError("Impossible de charger les couleurs."))
      .finally(() => setColorsLoading(false));
  }, [open, colorOptions.length]);

  /* -------------------- Sizes (FIXED) -------------------- */

  useEffect(() => {
    if (!open) return;

    // Reset si pas de catégorie
    if (!categoryId) {
      setSizeOptions([]);
      setSizesLoadedCategoryId(null);
      onSizesChange([]);
      return;
    }

    // Ne recharge que si la catégorie change
    if (sizesLoadedCategoryId === categoryId) return;

    setSizesLoading(true);
    setSizesError(null);

    let active = true;

    listingsClient
      .fetchSizesForCategory(categoryId)
      .then((list) => {
        if (!active) return;
        setSizeOptions(list);
        setSizesLoadedCategoryId(categoryId);
        onSizesChange(normalizeSelection(sizes, list));
      })
      .catch(() => {
        if (!active) return;
        setSizesError("Impossible de charger les tailles.");
        setSizeOptions([]);
        setSizesLoadedCategoryId(categoryId);
        onSizesChange([]);
      })
      .finally(() => {
        if (active) setSizesLoading(false);
      });

    return () => {
      active = false;
    };
  }, [open, categoryId, sizesLoadedCategoryId]);

  /* -------------------- City from listing -------------------- */

  const setCityFromListing = useCallback(() => {
    if (!listingCityName || cityId) return;
    const flattenedCities = flattenCityTree(cityOptions);
    const matched = flattenedCities.find(
      (option) => option.name.toLowerCase() === listingCityName.toLowerCase()
    );
    if (matched) {
      onCityIdChange(matched.id);
    }
  }, [cityId, cityOptions, listingCityName, onCityIdChange]);

  useEffect(() => {
    if (!open || cityOptions.length === 0) return;
    setCityFromListing();
  }, [open, cityOptions.length, setCityFromListing]);

  /* -------------------- Memoized states -------------------- */

  const loading = useMemo(
    () => ({
      cities: citiesLoading,
      colors: colorsLoading,
      sizes: sizesLoading,
    }),
    [citiesLoading, colorsLoading, sizesLoading]
  );

  const errors = useMemo(
    () => ({
      cities: citiesError,
      colors: colorsError,
      sizes: sizesError,
    }),
    [citiesError, colorsError, sizesError]
  );

  return {
    cityOptions,
    colorOptions,
    sizeOptions,
    loading,
    errors,
  };
};
