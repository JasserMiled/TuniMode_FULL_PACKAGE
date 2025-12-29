"use client";

import { useQuery } from "@tanstack/react-query";
import type { Listing } from "@/src/models/Listing";
import { listingsQueryOptions } from "@/src/services/queries";
import { queryKeys } from "@/src/services/queryKeys";
import type { SearchApiParams } from "../domain/filters";

export const useSearchQuery = (requestFilters: SearchApiParams) => {
  const { data, isLoading, error, refetch } = useQuery<Listing[]>({
    ...listingsQueryOptions(requestFilters),
    queryKey: queryKeys.listings({ scope: "search", requestFilters }),
  });

  return {
    results: data ?? [],
    loading: isLoading,
    error: error instanceof Error ? error.message : null,
    refetch,
  };
};
