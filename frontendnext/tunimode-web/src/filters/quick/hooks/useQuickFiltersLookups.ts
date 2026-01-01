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

  /* ------------------------------------------------------------------
   * CITIES
   * ------------------------------------------------------------------ */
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
      .finally(() => {
        setCitiesLoading(false);
      });
  }, [open, cityOptions.length]);

  /* ------------------------------------------------------------------
   * COLORS
   * ------------------------------------------------------------------ */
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
      .finally(() => {
        setColorsLoading(false);
      });
  }, [open, colorOptions.length]);

  // Nettoyage des couleurs sélectionnées quand les options changent
  useEffect(() => {
    if (!open) return;
    if (!colorOptions.length) return;
    if (!selectedColors.length) return;

    const filtered = selectedColors.filter((color) =>
      colorOptions.some((option) => option.id === color)
    );

    if (filtered.length !== selectedColors.length) {
      onColorsChange(filtered);
    }
  }, [open, colorOptions, selectedColors, onColorsChange]);

  /* ------------------------------------------------------------------
   * SIZES — Effet 1 : chargement (DEPEND UNIQUEMENT DE categoryId)
   * ------------------------------------------------------------------ */
  useEffect(() => {
    if (!open) return;

    if (!categoryId) {
      setSizeOptions([]);
      setSizesLoading(false);
      setSizesError(null);
      return;
    }

    setSizesLoading(true);
    setSizesError(null);

    listingsClient
      .fetchSizesForCategory(categoryId)
      .then((list) => {
        setSizeOptions(list);
      })
      .catch(() => {
        setSizesError(
          "Impossible de charger les tailles pour cette catégorie."
        );
        setSizeOptions([]);
      })
      .finally(() => {
        setSizesLoading(false);
      });
  }, [open, categoryId]);

  /* ------------------------------------------------------------------
   * SIZES — Effet 2 : nettoyage de la sélection (PAS DE LOADER)
   * ------------------------------------------------------------------ */
  useEffect(() => {
    if (!open) return;
    if (!sizeOptions.length) return;
    if (!selectedSizes.length) return;

    const filtered = selectedSizes.filter((size) =>
      sizeOptions.includes(size)
    );

    if (filtered.length !== selectedSizes.length) {
      onSizesChange(filtered);
    }
  }, [open, sizeOptions, selectedSizes, onSizesChange]);

  /* ------------------------------------------------------------------ */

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
