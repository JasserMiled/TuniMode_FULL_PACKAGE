"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { User } from "@/src/models/User";
import { hasFulfillmentConfig as hasFulfillmentConfigForUser } from "@/src/components/listings/new/domain/fulfillment";

type UseListingFulfillmentGuardArgs = {
  user?: User | null;
};

export const useListingFulfillmentGuard = ({ user }: UseListingFulfillmentGuardArgs) => {
  const [configurationError, setConfigurationError] = useState<string | null>(null);

  const hasFulfillmentConfig = useMemo(
    () => hasFulfillmentConfigForUser(user),
    [user]
  );

  useEffect(() => {
    if (hasFulfillmentConfig) {
      setConfigurationError(null);
    }
  }, [hasFulfillmentConfig]);

  const clearConfigurationError = useCallback(() => {
    setConfigurationError(null);
  }, []);

  return {
    hasFulfillmentConfig,
    configurationError,
    setConfigurationError,
    clearConfigurationError,
  };
};
