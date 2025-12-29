"use client";

import { useCallback, useState } from "react";

import {
  getValidationError,
  type QuickFiltersFormValues,
} from "@/src/filters/quick/domain/quickFilters";

export const useQuickFiltersValidation = () => {
  const [error, setError] = useState<string | null>(null);

  const validate = useCallback((values: QuickFiltersFormValues) => {
    const validationError = getValidationError(values);
    setError(validationError);
    return !validationError;
  }, []);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  return {
    error,
    validate,
    clearError,
  };
};
