"use client";

import { useCallback, useMemo } from "react";
import { useInfiniteQuery } from "@tanstack/react-query";
import { listingsClient } from "@/src/services/listingsClient";
import { queryKeys } from "@/src/services/queryKeys";
import type { Listing } from "@/src/models/Listing";

const LISTINGS_PAGE_SIZE = 15;

interface UseUserListingsResult {
  listings: Listing[];
  isLoading: boolean;
  hasMore: boolean;
  loadMore: () => void;
  isLoadingMore: boolean;
}

export function useUserListings(
  userId: number | null,
  enabled: boolean
): UseUserListingsResult {
  const listingsQuery = useInfiniteQuery<Listing[]>({
    queryKey: queryKeys.userListings(userId, { limit: LISTINGS_PAGE_SIZE }),
    enabled: Boolean(userId) && enabled,
    initialPageParam: 0,
    queryFn: ({ pageParam }) =>
      listingsClient.fetchUserListings(userId as number, {
        limit: LISTINGS_PAGE_SIZE,
        offset: Number(pageParam) || 0,
      }),
    getNextPageParam: (lastPage, pages) =>
      lastPage.length === LISTINGS_PAGE_SIZE
        ? pages.length * LISTINGS_PAGE_SIZE
        : undefined,
  });

  const listings = useMemo(
    () => (listingsQuery.data?.pages ?? []).flat(),
    [listingsQuery.data?.pages]
  );

  const loadMore = useCallback(() => {
    if (!listingsQuery.hasNextPage || listingsQuery.isFetchingNextPage) return;
    void listingsQuery.fetchNextPage();
  }, [listingsQuery]);

  return {
    listings,
    isLoading: listingsQuery.isLoading,
    hasMore: listingsQuery.hasNextPage ?? false,
    loadMore,
    isLoadingMore: listingsQuery.isFetchingNextPage,
  };
}
