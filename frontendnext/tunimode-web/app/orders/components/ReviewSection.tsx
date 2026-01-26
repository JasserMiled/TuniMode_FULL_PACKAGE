import { type FormEvent } from "react";
import { Review } from "@/src/models/Review";
import { ReviewForm } from "./ReviewForm";
import { ReviewList } from "./ReviewList";

type ReviewSectionProps = {
  canEvaluate: boolean;
  hasLeftReview: boolean;
  showReviewForm: boolean;
  reviewActionLabel: string;
  reviewsError: string | null;
  reviews: Review[];
  reviewRating: number;
  reviewComment: string;
  isSubmittingReview: boolean;
  onToggleForm: () => void;
  onCancelForm: () => void;
  onSubmitReview: (event: FormEvent<HTMLFormElement>) => void;
  onRatingChange: (value: number) => void;
  onCommentChange: (value: string) => void;
};

export const ReviewSection = ({
  canEvaluate,
  hasLeftReview,
  showReviewForm,
  reviewActionLabel,
  reviewsError,
  reviews,
  reviewRating,
  reviewComment,
  isSubmittingReview,
  onToggleForm,
  onCancelForm,
  onSubmitReview,
  onRatingChange,
  onCommentChange,
}: ReviewSectionProps) => (
  <div className="space-y-3 border-t pt-4">
    <div className="flex items-center justify-between">
      <p className="font-semibold">Évaluations</p>

      {canEvaluate && !hasLeftReview && (
        <button
          onClick={onToggleForm}
          className="rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
        >
          {showReviewForm ? "Fermer" : reviewActionLabel}
        </button>
      )}
    </div>

    {canEvaluate && hasLeftReview && (
      <p className="text-sm text-green-700">Vous avez déjà évalué cette commande.</p>
    )}

    {canEvaluate && showReviewForm && !hasLeftReview && (
      <ReviewForm
        reviewRating={reviewRating}
        reviewComment={reviewComment}
        isSubmitting={isSubmittingReview}
        onSubmit={onSubmitReview}
        onRatingChange={onRatingChange}
        onCommentChange={onCommentChange}
        onCancel={onCancelForm}
      />
    )}

    {reviewsError && <p className="text-sm text-red-600">{reviewsError}</p>}

    <ReviewList reviews={reviews} />
  </div>
);
