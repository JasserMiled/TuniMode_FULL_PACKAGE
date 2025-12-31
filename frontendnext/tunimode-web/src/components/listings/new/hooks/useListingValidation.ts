"use client";

import { useCallback, useState } from "react";
import {
  validateListingForm,
  type ListingFormValues,
} from "@/src/components/listings/new/domain/listing";

export const useListingValidation = () => {
  const [error, setError] = useState<string | null>(null);

  const validate = useCallback((values: ListingFormValues) => {
    const validationError = validateListingForm(values);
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
