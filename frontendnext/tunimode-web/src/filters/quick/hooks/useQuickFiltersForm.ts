"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

import type {
  QuickFiltersFormValues,
  QuickFiltersSelection,
} from "@/src/filters/quick/domain/quickFilters";

const toFormValues = (
  selection: QuickFiltersSelection
): QuickFiltersFormValues => ({
  cityIds: selection.cityIds ?? [],
  minPrice: selection.minPrice?.toString() ?? "",
  maxPrice: selection.maxPrice?.toString() ?? "",
  categoryId: selection.categoryId ?? null,
  sizes: selection.sizes ?? [],
  colors: selection.colors ?? [],
  deliveryAvailable: selection.deliveryAvailable ?? null,
});

const emptyValues: QuickFiltersFormValues = {
  cityIds: [],
  minPrice: "",
  maxPrice: "",
  categoryId: null,
  sizes: [],
  colors: [],
  deliveryAvailable: null,
};

export const useQuickFiltersForm = (
  open: boolean,
  initialSelection: QuickFiltersSelection
) => {
  const initialValues = useMemo(
    () => toFormValues(initialSelection),
    [initialSelection]
  );
  const [values, setValues] = useState<QuickFiltersFormValues>(initialValues);

  useEffect(() => {
    if (open) {
      setValues(initialValues);
    }
  }, [open, initialValues]);

  const updateField = useCallback(
    <K extends keyof QuickFiltersFormValues>(
      field: K,
      value: QuickFiltersFormValues[K]
    ) => {
      setValues((prev) => ({ ...prev, [field]: value }));
    },
    []
  );

  const reset = useCallback(() => {
    setValues(emptyValues);
  }, []);

  return {
    values,
    setValues,
    updateField,
    reset,
  };
};
