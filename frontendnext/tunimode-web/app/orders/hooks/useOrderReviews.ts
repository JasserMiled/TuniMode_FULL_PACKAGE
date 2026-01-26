import { useCallback, useMemo, useState } from "react";
import { useQueries } from "@tanstack/react-query";
import { Order } from "@/src/models/Order";
import { Review } from "@/src/models/Review";
import { orderReviewsQueryOptions } from "@/src/services/queries";

type UseOrderReviewsOptions = {
  orders: Order[];
  userId?: number | null;
};

export const useOrderReviews = ({ orders, userId }: UseOrderReviewsOptions) => {
  const [localReviewedOrders, setLocalReviewedOrders] = useState<number[]>([]);

  const orderIds = useMemo(
    () => Array.from(new Set(orders.map((order) => order.id))),
    [orders]
  );

  const reviewQueries = useQueries({
    queries: orderIds.map((orderId) => ({
      ...orderReviewsQueryOptions(orderId),
      enabled: Boolean(userId && orderId),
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

  return {
    isOrderReviewed,
    markOrderReviewed,
  };
};
