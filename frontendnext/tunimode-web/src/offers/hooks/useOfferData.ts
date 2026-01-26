import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";

import { useAuth } from "@/src/context/AuthContext";
import { offersQueryOptions } from "@/src/services/queries";
import type { Offer } from "@/src/models/Offer";
import { extractErrorMessage } from "@/src/offers/hooks/utils";

export const useOfferData = (offerId: number) => {
  const { user } = useAuth();
  const offersQuery = useQuery({
    ...offersQueryOptions,
    enabled: Boolean(user),
  });

  const offers = offersQuery.data ?? [];
  const offer = useMemo<Offer | null>(
    () => offers.find((item) => item.id === offerId) ?? null,
    [offers, offerId]
  );

  const error = offersQuery.error
    ? extractErrorMessage(offersQuery.error)
    : null;
  const isLoading = offersQuery.isLoading;
  const notFound = !offer && !isLoading && !error;

  return {
    offersQuery,
    offer,
    offers,
    isLoading,
    error,
    notFound,
  };
};
