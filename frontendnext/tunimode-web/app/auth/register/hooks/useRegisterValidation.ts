"use client";

import { useCallback, useState } from "react";
import { RegisterValues, validateRegisterPayload } from "../domain/register";

export const useRegisterValidation = () => {
  const [error, setError] = useState<string | null>(null);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  const validate = useCallback((values: RegisterValues) => {
    const message = validateRegisterPayload(values);

    if (message) {
      setError(message);
      return false;
    }

    setError(null);
    return true;
  }, []);

  return {
    error,
    validate,
    clearError,
  };
};
