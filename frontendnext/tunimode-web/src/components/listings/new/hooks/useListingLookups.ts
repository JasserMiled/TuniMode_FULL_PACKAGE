"use client";

import { useEffect, useMemo, useState } from "react";
import { listingsClient } from "@/src/services/listingsClient";
import type { Color } from "@/src/models/Color";

const normalizeSelection = (selected: string[], options: string[]) =>
  selected.filter((value) => options.includes(value));

const normalizeColorSelection = (selected: number[], options: Color[]) =>
  selected.filter((value) => options.some((option) => option.id === value));

const arraysEqual = <T>(left: T[], right: T[]) =>
  left.length === right.length && left.every((value, index) => Object.is(value, right[index]));

type UseListingLookupsArgs = {
  open: boolean;
  categoryId: number | null;
  colors: number[];
  sizes: string[];
  onColorsChange: (colors: number[]) => void;
  onSizesChange: (sizes: string[]) => void;
};

export const useListingLookups = ({
  open,
  categoryId,
  colors,
  sizes,
  onColorsChange,
  onSizesChange,
}: UseListingLookupsArgs) => {
  const [colorOptions, setColorOptions] = useState<Color[]>([]);
  const [sizeOptions, setSizeOptions] = useState<string[]>([]);

  const [colorsLoading, setColorsLoading] = useState(false);
  const [sizesLoading, setSizesLoading] = useState(false);

  const [colorsError, setColorsError] = useState<string | null>(null);
  const [sizesError, setSizesError] = useState<string | null>(null);

  const [sizesLoadedCategoryId, setSizesLoadedCategoryId] = useState<number | null>(null);

  /* -------------------- Colors -------------------- */

  useEffect(() => {
    if (!open || colorOptions.length > 0) return;

    setColorsLoading(true);
    setColorsError(null);

    listingsClient
      .fetchColors()
      .then((data) => {
        setColorOptions(data);
        const normalizedColors = normalizeColorSelection(colors, data);
        if (!arraysEqual(colors, normalizedColors)) {
          onColorsChange(normalizedColors);
        }
      })
      .catch(() => setColorsError("Impossible de charger les couleurs."))
      .finally(() => setColorsLoading(false));
  }, [open, colorOptions.length, colors, onColorsChange]);

  useEffect(() => {
    if (!open || colorOptions.length === 0) return;
    const normalizedColors = normalizeColorSelection(colors, colorOptions);
    if (arraysEqual(colors, normalizedColors)) return;
    onColorsChange(normalizedColors);
  }, [open, colors, colorOptions, onColorsChange]);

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
        const normalizedSizes = normalizeSelection(sizes, list);
        if (!arraysEqual(sizes, normalizedSizes)) {
          onSizesChange(normalizedSizes);
        }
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
  }, [open, categoryId, sizesLoadedCategoryId, sizes, onSizesChange]);

  useEffect(() => {
    if (!open || !categoryId || sizesLoadedCategoryId !== categoryId) return;
    if (sizeOptions.length === 0) return;
    const normalizedSizes = normalizeSelection(sizes, sizeOptions);
    if (arraysEqual(sizes, normalizedSizes)) return;
    onSizesChange(normalizedSizes);
  }, [open, categoryId, sizesLoadedCategoryId, sizes, sizeOptions, onSizesChange]);

  /* -------------------- Memoized states -------------------- */

  const loading = useMemo(
    () => ({
      colors: colorsLoading,
      sizes: sizesLoading,
    }),
    [colorsLoading, sizesLoading]
  );

  const errors = useMemo(
    () => ({
      colors: colorsError,
      sizes: sizesError,
    }),
    [colorsError, sizesError]
  );

  return {
    colorOptions,
    sizeOptions,
    loading,
    errors,
  };
};
