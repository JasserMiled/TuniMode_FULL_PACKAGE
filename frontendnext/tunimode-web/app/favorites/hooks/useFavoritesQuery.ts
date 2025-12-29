"use client";

import { useInfiniteQuery } from "@tanstack/react-query";

import { FavoriteCollections } from "@/src/models/Favorite";
import { listingsClient } from "@/src/services/listingsClient";
import { favoritesQueryOptions } from "@/src/services/queries";
import { queryKeys } from "@/src/services/queryKeys";

const PAGE_SIZE = 15;

export const useFavoritesQuery = () => {
  const favoritesQuery = useInfiniteQuery<FavoriteCollections>({
    ...favoritesQueryOptions({ limit: PAGE_SIZE, offset: 0 }),
    queryKey: queryKeys.favorites({ scope: "listings" }),
    getNextPageParam: (lastPage, pages) => {
      const loadedListings = pages.reduce(
        (sum, page) => sum + page.listings.length,
        0
      );
      const totalListings = lastPage.listingsTotal;
      const pageSize = lastPage.listingsPageSize ?? PAGE_SIZE;

      if (typeof totalListings === "number") {
        if (loadedListings >= totalListings) return undefined;
      } else if (lastPage.listings.length < pageSize) {
        return undefined;
      }

      return loadedListings;
    },
    initialPageParam: 0,
    queryFn: ({ pageParam }) =>
      listingsClient.fetchFavorites({
        limit: PAGE_SIZE,
        offset: Number(pageParam) || 0,
      }),
  });

  return {
    pages: favoritesQuery.data?.pages,
    isLoading: favoritesQuery.isLoading,
    isFetchingNextPage: favoritesQuery.isFetchingNextPage,
    hasNextPage: favoritesQuery.hasNextPage ?? false,
    fetchNextPage: favoritesQuery.fetchNextPage,
    error: favoritesQuery.error,
  };
};
