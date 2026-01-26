import Link from "next/link";
import { Review } from "@/src/models/Review";
import RatingStars from "@/src/components/RatingStars";
import { sanitizeText } from "@/src/utils/sanitize";
import { getInitials } from "../domain/identity";

type ReviewItemProps = {
  review: Review;
};

export const ReviewItem = ({ review }: ReviewItemProps) => {
  const reviewerName = sanitizeText(review.reviewerName);
  const safeComment = sanitizeText(review.comment);

  return (
    <div className="rounded-lg border bg-white p-3">
      <div className="flex items-start gap-3">
        <div className="flex h-12 w-12 items-center justify-center overflow-hidden rounded-full border border-neutral-200 bg-gray-100 text-sm font-semibold text-neutral-600">
          {review.reviewerAvatarUrl ? (
            <img
              src={review.reviewerAvatarUrl}
              alt={`Avatar de ${review.reviewerName ?? "l'utilisateur"}`}
              className="h-full w-full object-cover"
            />
          ) : (
            <span>{getInitials(review.reviewerName)}</span>
          )}
        </div>

        <div className="flex-1">
          <div className="flex items-center gap-2">
            {review.reviewerId ? (
              <Link
                href={`/profile/${review.reviewerId}`}
                className="text-base font-semibold text-[#036BC3] hover:underline"
              >
                {reviewerName || "Utilisateur"}
              </Link>
            ) : (
              <p className="text-base font-semibold text-[#036BC3]">
                {reviewerName || "Utilisateur"}
              </p>
            )}
          </div>

          <div className="mt-1">
            <RatingStars rating={review.rating} size="sm" />
          </div>

          {safeComment && <p className="mt-2 text-sm text-neutral-800">{safeComment}</p>}
        </div>
      </div>
    </div>
  );
};
