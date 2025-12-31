"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { listingsClient, type CityOption, type ColorOption } from "@/src/services/listingsClient";

const normalizeSelection = (selected: string[], options: string[]) =>
  selected.filter((value) => options.includes(value));

const normalizeColorSelection = (selected: string[], options: ColorOption[]) =>
  selected.filter((value) => options.some((option) => option.name === value));

type UseListingLookupsArgs = {
  open: boolean;
  categoryId: number | null;
  colors: string[];
  sizes: string[];
  cityId: number | null;
  listingCityName?: string | null;
  onColorsChange: (colors: string[]) => void;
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
  const [cityOptions, setCityOptions] = useState<CityOption[]>([]);
  const [colorOptions, setColorOptions] = useState<ColorOption[]>([]);
  const [sizeOptions, setSizeOptions] = useState<string[]>([]);

  const [citiesLoading, setCitiesLoading] = useState(false);
  const [colorsLoading, setColorsLoading] = useState(false);
  const [sizesLoading, setSizesLoading] = useState(false);

  const [citiesError, setCitiesError] = useState<string | null>(null);
  const [colorsError, setColorsError] = useState<string | null>(null);
  const [sizesError, setSizesError] = useState<string | null>(null);

  const [colorsLoaded, setColorsLoaded] = useState(false);
  const [sizesLoadedCategoryId, setSizesLoadedCategoryId] = useState<number | null>(null);

  useEffect(() => {
    if (!open || cityOptions.length > 0) return;

    setCitiesLoading(true);
    setCitiesError(null);

    listingsClient
      .fetchCities()
      .then((data) => {
        setCityOptions(data);
      })
      .catch(() => setCitiesError("Impossible de charger les villes."))
      .finally(() => setCitiesLoading(false));
  }, [open, cityOptions.length]);

  useEffect(() => {
    if (!open || colorOptions.length > 0) return;

    setColorsLoading(true);
    setColorsError(null);

    listingsClient
      .fetchColors()
      .then((data) => {
        setColorOptions(data);
        const filtered = normalizeColorSelection(colors, data);
        if (filtered.length !== colors.length) {
          onColorsChange(filtered);
        }
      })
      .catch(() => setColorsError("Impossible de charger les couleurs."))
      .finally(() => {
        setColorsLoading(false);
        setColorsLoaded(true);
      });
  }, [open, colorOptions.length, colors, onColorsChange]);

  useEffect(() => {
    if (!open) return;

    if (!categoryId) {
      const hasSizes = sizes.length > 0;
      const hasOptions = sizeOptions.length > 0;
      if (hasOptions) {
        setSizeOptions([]);
      }
      if (sizesLoadedCategoryId !== null) {
        setSizesLoadedCategoryId(null);
      }
      if (hasSizes) {
        onSizesChange([]);
      }
      return;
    }

    setSizesLoading(true);
    setSizesError(null);

    let active = true;

    listingsClient
      .fetchSizesForCategory(categoryId)
      .then((list) => {
        if (!active) return;
        setSizeOptions(list);
        setSizesLoadedCategoryId(categoryId);
        const filtered = normalizeSelection(sizes, list);
        if (filtered.length !== sizes.length) {
          onSizesChange(filtered);
        }
      })
      .catch(() => {
        if (!active) return;
        setSizesError("Impossible de charger les tailles.");
        setSizeOptions([]);
        setSizesLoadedCategoryId(categoryId);
        if (sizes.length > 0) {
          onSizesChange([]);
        }
      })
      .finally(() => {
        if (active) {
          setSizesLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [
    categoryId,
    onSizesChange,
    open,
    sizeOptions.length,
    sizes,
    sizesLoadedCategoryId,
  ]);

  useEffect(() => {
    if (!colorsLoaded) return;
    if (colorOptions.length === 0 && colors.length > 0) {
      onColorsChange([]);
    }
  }, [colors, colorOptions.length, colorsLoaded, onColorsChange]);

  useEffect(() => {
    if (!sizesLoadedCategoryId) return;
    if (sizesLoadedCategoryId !== categoryId) return;
    if (sizeOptions.length === 0 && sizes.length > 0) {
      onSizesChange([]);
    }
  }, [categoryId, sizeOptions.length, sizes, sizesLoadedCategoryId, onSizesChange]);

  const setCityFromListing = useCallback(() => {
    if (!listingCityName || cityId) return;
    const matched = cityOptions.find(
      (option) => option.name.toLowerCase() === listingCityName.toLowerCase()
    );
    if (matched) {
      onCityIdChange(matched.id);
    }
  }, [cityId, cityOptions, listingCityName, onCityIdChange]);

  useEffect(() => {
    if (!open) return;
    if (cityOptions.length === 0) return;
    setCityFromListing();
  }, [open, cityOptions.length, setCityFromListing]);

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
