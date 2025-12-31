"use client";

import { useEffect, useState } from "react";

import { listingsClient, type CityOption } from "@/src/services/listingsClient";
import type { Color } from "@/src/models/Color";

type UseQuickFiltersLookupsArgs = {
  open: boolean;
  categoryId: number | null;
  selectedColors: number[];
  selectedSizes: string[];
  onColorsChange: (colors: number[]) => void;
  onSizesChange: (sizes: string[]) => void;
};

export const useQuickFiltersLookups = ({
  open,
  categoryId,
  selectedColors,
  selectedSizes,
  onColorsChange,
  onSizesChange,
}: UseQuickFiltersLookupsArgs) => {
  const [cityOptions, setCityOptions] = useState<CityOption[]>([]);
  const [colorOptions, setColorOptions] = useState<Color[]>([]);
  const [sizeOptions, setSizeOptions] = useState<string[]>([]);

  const [citiesLoading, setCitiesLoading] = useState(false);
  const [colorsLoading, setColorsLoading] = useState(false);
  const [sizesLoading, setSizesLoading] = useState(false);

  const [citiesError, setCitiesError] = useState<string | null>(null);
  const [colorsError, setColorsError] = useState<string | null>(null);
  const [sizesError, setSizesError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    if (colorOptions.length > 0) return;

    setColorsLoading(true);
    setColorsError(null);

    listingsClient
      .fetchColors()
      .then((data) => {
        setColorOptions(data);
      })
      .catch(() => {
        setColorsError("Impossible de charger les couleurs disponibles.");
      })
      .finally(() => setColorsLoading(false));
  }, [open, colorOptions.length]);

  useEffect(() => {
    if (!open) return;
    if (cityOptions.length > 0) return;

    setCitiesLoading(true);
    setCitiesError(null);

    listingsClient
      .fetchCities()
      .then((data) => {
        setCityOptions(data);
      })
      .catch(() => {
        setCitiesError("Impossible de charger les villes.");
      })
      .finally(() => setCitiesLoading(false));
  }, [open, cityOptions.length]);

  useEffect(() => {
    if (!open) return;

    if (!categoryId) {
      setSizeOptions([]);
      if (selectedSizes.length > 0) {
        onSizesChange([]);
      }
      return;
    }

    setSizesLoading(true);
    setSizesError(null);

    listingsClient
      .fetchSizesForCategory(categoryId)
      .then((list) => {
        setSizeOptions(list);
        const filtered = selectedSizes.filter((size) => list.includes(size));
        if (filtered.length !== selectedSizes.length) {
          onSizesChange(filtered);
        }
      })
      .catch(() => {
        setSizesError("Impossible de charger les tailles pour cette catégorie.");
      })
      .finally(() => setSizesLoading(false));
  }, [open, categoryId, selectedSizes, onSizesChange]);

  useEffect(() => {
    if (!open) return;
    if (colorOptions.length === 0) return;

    const filtered = selectedColors.filter((color) =>
      colorOptions.some((option) => option.id === color)
    );
    if (filtered.length !== selectedColors.length) {
      onColorsChange(filtered);
    }
  }, [open, colorOptions, selectedColors, onColorsChange]);

  return {
    cityOptions,
    colorOptions,
    sizeOptions,
    citiesLoading,
    colorsLoading,
    sizesLoading,
    citiesError,
    colorsError,
    sizesError,
  };
};
