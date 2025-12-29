"use client";

import { useCallback, useState } from "react";
import { validateLoginPayload } from "../domain/login";
import type { LoginFormValues } from "./useLoginForm";

export const useLoginValidation = () => {
  const [error, setError] = useState<string | null>(null);

  const validate = useCallback((values: LoginFormValues) => {
    const message = validateLoginPayload(values);

    if (message) {
      setError(message);
      return false;
    }

    setError(null);
    return true;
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
