"use client";

import { useCallback, useState } from "react";
import { RegisterValues, Role } from "../domain/register";

const defaultValues: RegisterValues = {
  role: "client",
  profileName: "",
  businessName: "",
  fullName: "",
  email: "",
  phone: "",
  dateOfBirth: "",
  password: "",
  confirmPassword: "",
  acceptTerms: false,
};

type UseRegisterFormOptions = {
  onResetError?: () => void;
};

export const useRegisterForm = (options: UseRegisterFormOptions = {}) => {
  const [values, setValues] = useState<RegisterValues>(defaultValues);

  const resetError = useCallback(() => {
    options.onResetError?.();
  }, [options]);

  const updateField = useCallback(
    <K extends keyof RegisterValues>(name: K, value: RegisterValues[K]) => {
      setValues((prev) => ({ ...prev, [name]: value }));
      resetError();
    },
    [resetError]
  );

  const setRole = useCallback(
    (role: Role) => {
      setValues((prev) => ({ ...prev, role }));
      resetError();
    },
    [resetError]
  );

  return {
    values,
    updateField,
    resetError,
    setRole,
  };
};
