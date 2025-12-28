import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Listing } from "@/src/models/Listing";
import { FavoriteCollections } from "@/src/models/Favorite";
import { User } from "@/src/models/User";
import { favoritesQueryOptions } from "@/src/services/queries";
import { queryKeys } from "@/src/services/queryKeys";
import { listingsClient } from "@/src/services/listingsClient";

export const useFavoritesState = (
  user: User | null,
  listing: Listing | undefined,
  seller: User | undefined
) => {
  const queryClient = useQueryClient();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const favoritesQuery = useQuery({
    ...favoritesQueryOptions(),
    enabled: Boolean(user),
  });

  const favoritesData = favoritesQuery.data;

  const derivedIsFavoriteListing = useMemo(() => {
    if (!listing?.id || !favoritesData) return false;
    return favoritesData.listings.some((fav) => fav.id === listing.id);
  }, [favoritesData, listing?.id]);

  const derivedIsFavoriteSeller = useMemo(() => {
    if (!seller?.sellerId || !favoritesData) return false;
    return favoritesData.sellers.some((fav) => fav.sellerId === seller.sellerId);
  }, [favoritesData, seller?.sellerId]);

  const updateFavoritesCache = (
    updater: (prev: FavoriteCollections) => FavoriteCollections
  ) => {
    queryClient.setQueryData(
      queryKeys.favorites(undefined),
      (prev: FavoriteCollections | undefined) =>
        updater(prev ?? { listings: [], sellers: [] })
    );
  };

  const toggleFavoriteListingMutation = useMutation({
    mutationFn: async (nextState: boolean) => {
      if (!listing) return false;
      return nextState
        ? listingsClient.addFavoriteListing(listing.id)
        : listingsClient.removeFavoriteListing(listing.id);
    },
    onMutate: async (nextState) => {
      if (!listing) return undefined;
      await queryClient.cancelQueries({ queryKey: queryKeys.favorites(undefined) });
      const previous = queryClient.getQueryData<FavoriteCollections>(
        queryKeys.favorites(undefined)
      );
      updateFavoritesCache((prev) => ({
        ...prev,
        listings: nextState
          ? [...prev.listings.filter((item) => item.id !== listing.id), listing]
          : prev.listings.filter((item) => item.id !== listing.id),
      }));
      setErrorMessage(null);
      return { previous };
    },
    onError: (error, _vars, context) => {
      if (context?.previous) {
        queryClient.setQueryData(queryKeys.favorites(undefined), context.previous);
      }
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Impossible de mettre à jour les favoris."
      );
    },
    onSuccess: (ok, _vars, context) => {
      if (!ok) {
        if (context?.previous) {
          queryClient.setQueryData(queryKeys.favorites(undefined), context.previous);
        }
        setErrorMessage("Impossible de mettre à jour les favoris.");
      }
    },
    onSettled: () => {
      void queryClient.invalidateQueries({
        queryKey: queryKeys.favorites({ scope: "listings" }),
      });
    },
  });

  const toggleFavoriteSellerMutation = useMutation({
    mutationFn: async (nextState: boolean) => {
      if (!seller?.sellerId) return false;
      return nextState
        ? listingsClient.addFavoriteSeller(seller.sellerId)
        : listingsClient.removeFavoriteSeller(seller.sellerId);
    },
    onMutate: async (nextState) => {
      if (!seller?.sellerId) return undefined;
      await queryClient.cancelQueries({ queryKey: queryKeys.favorites(undefined) });
      const previous = queryClient.getQueryData<FavoriteCollections>(
        queryKeys.favorites(undefined)
      );
      updateFavoritesCache((prev) => ({
        ...prev,
        sellers: nextState
          ? [...prev.sellers.filter((item) => item.sellerId !== seller.sellerId), seller]
          : prev.sellers.filter((item) => item.sellerId !== seller.sellerId),
      }));
      setErrorMessage(null);
      return { previous };
    },
    onError: (error, _vars, context) => {
      if (context?.previous) {
        queryClient.setQueryData(queryKeys.favorites(undefined), context.previous);
      }
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Impossible de mettre à jour les favoris vendeur."
      );
    },
    onSuccess: (ok, _vars, context) => {
      if (!ok) {
        if (context?.previous) {
          queryClient.setQueryData(queryKeys.favorites(undefined), context.previous);
        }
        setErrorMessage("Impossible de mettre à jour les favoris vendeur.");
      }
    },
    onSettled: () => {
      void queryClient.invalidateQueries({
        queryKey: queryKeys.favorites({ scope: "listings" }),
      });
    },
  });

  const toggleFavoriteListing = () => {
    if (!listing) return;
    toggleFavoriteListingMutation.mutate(!derivedIsFavoriteListing);
  };

  const toggleFavoriteSeller = () => {
    if (!seller?.sellerId) return;
    toggleFavoriteSellerMutation.mutate(!derivedIsFavoriteSeller);
  };

  return {
    favoritesQuery,
    isFavoriteListing: derivedIsFavoriteListing,
    isFavoriteSeller: derivedIsFavoriteSeller,
    toggleFavoriteListing,
    toggleFavoriteSeller,
    errorMessage,
    isTogglingListing: toggleFavoriteListingMutation.isPending,
    isTogglingSeller: toggleFavoriteSellerMutation.isPending,
    clearError: () => setErrorMessage(null),
  };
};
