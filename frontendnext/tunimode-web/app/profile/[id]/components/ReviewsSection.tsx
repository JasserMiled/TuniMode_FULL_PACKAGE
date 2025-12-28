"use client";

import type { Review } from "@/src/models/Review";
import { ReviewItem } from "./ReviewItem";

interface ReviewsSectionProps {
  reviews: Review[];
  isLoading: boolean;
  hasMore: boolean;
  isLoadingMore: boolean;
  onLoadMore: () => void;
}

export function ReviewsSection({
  reviews,
  isLoading,
  hasMore,
  isLoadingMore,
  onLoadMore,
}: ReviewsSectionProps) {
  const isInitialLoading = isLoading && reviews.length === 0;
  const isEmpty = !isLoading && reviews.length === 0;
  const showLoadMore = hasMore || isLoadingMore;
  const loadMoreLabel = isLoadingMore ? "Chargement..." : "Voir plus";

  if (isInitialLoading) {
    return <p className="text-neutral-500 text-center">Chargement...</p>;
  }

  if (isEmpty) {
    return (
      <p className="text-neutral-500 text-center">
        Cet utilisateur n’a pas encore reçu d’avis.
      </p>
    );
  }

  return (
    <>
      {reviews.map((review) => (
        <ReviewItem key={review.id} review={review} />
      ))}

      {showLoadMore && (
        <div className="flex justify-center mt-4">
          <button
            onClick={onLoadMore}
            disabled={isLoading || isLoadingMore}
            className="px-6 py-3 rounded-full border border-neutral-900 text-neutral-900 font-medium hover:bg-neutral-900 hover:text-white transition disabled:opacity-50"
          >
            {loadMoreLabel}
          </button>
        </div>
      )}
    </>
  );
}
