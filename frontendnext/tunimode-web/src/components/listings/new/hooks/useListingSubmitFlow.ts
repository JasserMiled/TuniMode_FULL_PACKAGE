"use client";

import { useCallback } from "react";
import type { FormEvent } from "react";
import type { ListingFormValues } from "@/src/components/listings/new/domain/listing";

const CONFIGURATION_ERROR_MESSAGE =
  "Configurez la livraison et le retrait dans les paramètres vendeur avant de publier.";

type UseListingSubmitFlowArgs = {
  values: ListingFormValues;
  hasFulfillmentConfig: boolean;
  validate: (values: ListingFormValues) => boolean;
  submit: (values: ListingFormValues) => Promise<boolean>;
  resetForm: () => void;
  clearValidationError: () => void;
  clearStatus: () => void;
  setConfigurationError: (message: string | null) => void;
};

export const useListingSubmitFlow = ({
  values,
  hasFulfillmentConfig,
  validate,
  submit,
  resetForm,
  clearValidationError,
  clearStatus,
  setConfigurationError,
}: UseListingSubmitFlowArgs) => {
  const handleSubmit = useCallback(
    async (event: FormEvent) => {
      event.preventDefault();
      clearValidationError();
      clearStatus();
      setConfigurationError(null);

      if (!hasFulfillmentConfig) {
        setConfigurationError(CONFIGURATION_ERROR_MESSAGE);
        return;
      }

      if (!validate(values)) {
        return;
      }

      const ok = await submit(values);
      if (ok) {
        resetForm();
      }
    },
    [
      clearStatus,
      clearValidationError,
      hasFulfillmentConfig,
      resetForm,
      setConfigurationError,
      submit,
      validate,
      values,
    ]
  );

  return { handleSubmit };
};
