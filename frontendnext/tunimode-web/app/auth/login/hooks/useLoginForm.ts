"use client";

import { useCallback, useState } from "react";
import type { LoginPayload } from "../domain/login";

export type LoginFormValues = LoginPayload;

const initialValues: LoginFormValues = {
  email: "",
  password: "",
  rememberMe: false,
};

export const useLoginForm = () => {
  const [values, setValues] = useState<LoginFormValues>(initialValues);

  const updateField = useCallback(
    (name: keyof LoginFormValues, value: string | boolean) => {
      setValues((current) => ({
        ...current,
        [name]: value,
      }));
    },
    []
  );

  const reset = useCallback(() => {
    setValues(initialValues);
  }, []);

  return {
    values,
    updateField,
    reset,
  };
};
