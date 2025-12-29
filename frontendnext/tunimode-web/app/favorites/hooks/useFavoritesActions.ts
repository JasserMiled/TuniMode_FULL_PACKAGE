"use client";

import { useCallback, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";

import { listingsClient } from "@/src/services/listingsClient";
import { queryKeys } from "@/src/services/queryKeys";

const listingErrorMessage = "Impossible de mettre à jour vos favoris";
const sellerErrorMessage = "Impossible de mettre à jour vos vendeurs favoris";

export const useFavoritesActions = () => {
  const queryClient = useQueryClient();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const invalidateFavorites = useCallback(
    () =>
      queryClient.invalidateQueries({
        queryKey: queryKeys.favorites({ scope: "listings" }),
      }),
    [queryClient]
  );

  const removeListing = useCallback(
    async (listingId: number) => {
      try {
        await listingsClient.removeFavoriteListing(listingId);
        await invalidateFavorites();
        setErrorMessage(null);
      } catch (error) {
        setErrorMessage(
          error instanceof Error ? error.message : listingErrorMessage
        );
      }
    },
    [invalidateFavorites]
  );

  const removeSeller = useCallback(
    async (sellerId?: number | null) => {
      if (!sellerId) {
        return;
      }

      try {
        await listingsClient.removeFavoriteSeller(sellerId);
        await invalidateFavorites();
        setErrorMessage(null);
      } catch (error) {
        setErrorMessage(
          error instanceof Error ? error.message : sellerErrorMessage
        );
      }
    },
    [invalidateFavorites]
  );

  return {
    errorMessage,
    removeListing,
    removeSeller,
  };
};
