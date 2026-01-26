import { type FormEvent, useCallback, useMemo, useState } from "react";
import { useQueries, useQuery } from "@tanstack/react-query";
import { Order } from "@/src/models/Order";
import { Review } from "@/src/models/Review";
import { reviewsClient } from "@/src/services/reviewsClient";
import { orderReviewsQueryOptions } from "@/src/services/queries";
import { extractErrorMessage } from "../domain/errors";

type UseOrderReviewsListOptions = {
  orders: Order[];
  userId?: number | null;
};

type UseOrderReviewsDetailOptions = {
  orderId: number | null;
  userId?: number | null;
  enabled?: boolean;
};

type UseOrderReviewsOptions = UseOrderReviewsListOptions | UseOrderReviewsDetailOptions;

const isListOptions = (
  options: UseOrderReviewsOptions
): options is UseOrderReviewsListOptions => "orders" in options;

export const useOrderReviews = (options: UseOrderReviewsOptions) => {
  const isListMode = isListOptions(options);
  const orders = isListMode ? options.orders : [];
  const userId = options.userId;
  const orderId = isListMode ? null : options.orderId;
  const detailEnabled = isListMode ? false : options.enabled ?? true;

  const [localReviewedOrders, setLocalReviewedOrders] = useState<number[]>([]);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);
  const [reviewErrorMessage, setReviewErrorMessage] = useState<string | null>(null);

  const orderIds = useMemo(
    () => Array.from(new Set(orders.map((order) => order.id))),
    [orders]
  );

  const reviewQueries = useQueries({
    queries: orderIds.map((orderId) => ({
      ...orderReviewsQueryOptions(orderId),
      enabled: Boolean(isListMode && userId && orderId),
    })),
  });

  const reviewedByOrderId = useMemo(() => {
    const lookup = new Map<number, boolean>();
    orderIds.forEach((orderId, index) => {
      const query = reviewQueries[index];
      const reviews = (query?.data ?? []) as Review[];
      const hasReviewed = Boolean(
        userId && reviews.some((review) => review.reviewerId === userId)
      );
      lookup.set(orderId, hasReviewed);
    });
    return lookup;
  }, [orderIds, reviewQueries, userId]);

  const isOrderReviewed = useCallback(
    (orderId: number) =>
      localReviewedOrders.includes(orderId) ||
      Boolean(reviewedByOrderId.get(orderId)),
    [localReviewedOrders, reviewedByOrderId]
  );

  const markOrderReviewed = useCallback((orderId: number) => {
    setLocalReviewedOrders((prev) =>
      prev.includes(orderId) ? prev : [...prev, orderId]
    );
  }, []);

  const detailReviewsQuery = useQuery({
    ...orderReviewsQueryOptions(orderId ?? null),
    enabled: Boolean(!isListMode && orderId && detailEnabled),
  });

  const reviews = (detailReviewsQuery.data ?? []) as Review[];
  const reviewsError =
    reviewErrorMessage ??
    (detailReviewsQuery.error ? extractErrorMessage(detailReviewsQuery.error) : null);

  const submitReview = useCallback(
    async (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      if (isListMode || !orderId || !userId) return;

      const normalizedRating = Math.min(5, Math.max(1, Math.round(reviewRating)));

      setIsSubmittingReview(true);

      try {
        await reviewsClient.submitReview({
          sellerOrderId: orderId,
          rating: normalizedRating,
          comment: reviewComment.trim() || undefined,
        });

        await detailReviewsQuery.refetch();
        setShowReviewForm(false);
        setReviewComment("");
        setReviewRating(5);
        setReviewErrorMessage(null);
      } catch (error) {
        setReviewErrorMessage(extractErrorMessage(error));
      } finally {
        setIsSubmittingReview(false);
      }
    },
    [
      detailReviewsQuery,
      isListMode,
      orderId,
      reviewComment,
      reviewRating,
      userId,
    ]
  );

  return {
    isOrderReviewed,
    markOrderReviewed,
    reviews,
    reviewsError,
    reviewRating,
    reviewComment,
    showReviewForm,
    isSubmittingReview,
    setReviewRating,
    setReviewComment,
    setShowReviewForm,
    submitReview,
    refetchReviews: detailReviewsQuery.refetch,
  };
};
