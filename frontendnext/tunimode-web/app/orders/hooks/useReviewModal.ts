import { type FormEvent, useCallback, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Order } from "@/src/models/Order";
import { reviewsClient } from "@/src/services/reviewsClient";
import { queryKeys } from "@/src/services/queryKeys";

type UseReviewModalOptions = {
  userId?: number | null;
  onReviewed?: (orderId: number) => void;
};

export const useReviewModal = ({ userId, onReviewed }: UseReviewModalOptions) => {
  const queryClient = useQueryClient();
  const [reviewModalOrder, setReviewModalOrder] = useState<Order | null>(null);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);
  const [reviewError, setReviewError] = useState<string | null>(null);

  const extractError = (error: unknown) =>
    error instanceof Error ? error.message : "Une erreur est survenue";

  const closeReviewModal = useCallback(() => {
    setReviewModalOrder(null);
    setReviewComment("");
    setReviewRating(5);
    setReviewError(null);
  }, []);

  const openReviewModal = useCallback((order: Order) => {
    setReviewModalOrder(order);
  }, []);

  const submitReview = useCallback(
    async (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      if (!reviewModalOrder || !userId) return;

      const normalizedRating = Math.min(5, Math.max(1, Math.round(reviewRating)));

      setIsSubmittingReview(true);
      setReviewError(null);

      try {
        await reviewsClient.submitReview({
          sellerOrderId: reviewModalOrder.id,
          rating: normalizedRating,
          comment: reviewComment.trim() || undefined,
        });
        onReviewed?.(reviewModalOrder.id);
        await queryClient.invalidateQueries({
          queryKey: queryKeys.orderReviews(reviewModalOrder.id),
        });
        closeReviewModal();
      } catch (error) {
        setReviewError(extractError(error));
      } finally {
        setIsSubmittingReview(false);
      }
    },
    [
      closeReviewModal,
      onReviewed,
      queryClient,
      reviewComment,
      reviewModalOrder,
      reviewRating,
      userId,
    ]
  );

  return {
    reviewModalOrder,
    reviewRating,
    reviewComment,
    isSubmittingReview,
    reviewError,
    openReviewModal,
    closeReviewModal,
    submitReview,
    setReviewRating,
    setReviewComment,
  };
};
