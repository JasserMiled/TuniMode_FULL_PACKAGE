"use client";

import { useCallback, useMemo } from "react";
import { useInfiniteQuery } from "@tanstack/react-query";
import { reviewsClient } from "@/src/services/reviewsClient";
import { queryKeys } from "@/src/services/queryKeys";
import type { Review } from "@/src/models/Review";

const REVIEWS_PAGE_SIZE = 10;

interface UseUserReviewsResult {
  reviews: Review[];
  isLoading: boolean;
  hasMore: boolean;
  loadMore: () => void;
  isLoadingMore: boolean;
}

export function useUserReviews(userId: number | null): UseUserReviewsResult {
  const reviewsQuery = useInfiniteQuery<Review[]>({
    queryKey: queryKeys.userReviews(userId, { limit: REVIEWS_PAGE_SIZE }),
    enabled: Boolean(userId),
    initialPageParam: 0,
    queryFn: ({ pageParam }) =>
      reviewsClient.fetchUserReviews(userId as number, {
        limit: REVIEWS_PAGE_SIZE,
        offset: Number(pageParam) || 0,
      }),
    getNextPageParam: (lastPage, pages) =>
      lastPage.length === REVIEWS_PAGE_SIZE
        ? pages.length * REVIEWS_PAGE_SIZE
        : undefined,
  });

  const reviews = useMemo(
    () => (reviewsQuery.data?.pages ?? []).flat(),
    [reviewsQuery.data?.pages]
  );

  const loadMore = useCallback(() => {
    if (!reviewsQuery.hasNextPage || reviewsQuery.isFetchingNextPage) return;
    void reviewsQuery.fetchNextPage();
  }, [reviewsQuery]);

  return {
    reviews,
    isLoading: reviewsQuery.isLoading,
    hasMore: reviewsQuery.hasNextPage ?? false,
    loadMore,
    isLoadingMore: reviewsQuery.isFetchingNextPage,
  };
}
