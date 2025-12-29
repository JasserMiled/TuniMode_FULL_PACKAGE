"use client";

import { useCallback, useState } from "react";
import {
  normalizePayload,
  validateListingPayload,
  type ListingFormValues,
} from "@/src/components/listings/new/domain/listing";

export const useListingValidation = () => {
  const [error, setError] = useState<string | null>(null);

  const validate = useCallback((values: ListingFormValues) => {
    const payload = normalizePayload(values);
    const validationError = validateListingPayload(payload);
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
