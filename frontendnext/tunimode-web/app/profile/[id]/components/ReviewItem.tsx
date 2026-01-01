"use client";

import Link from "next/link";
import RatingStars from "@/src/components/RatingStars";
import type { Review } from "@/src/models/Review";
import { sanitizeText } from "@/src/utils/sanitize";
import { ReviewerAvatar } from "./ReviewerAvatar";

interface ReviewItemProps {
  review: Review;
}

export function ReviewItem({ review }: ReviewItemProps) {
  const reviewerName = sanitizeText(review.reviewerName);
  const safeComment = sanitizeText(review.comment);
  const safeOrderRef = sanitizeText(review.orderReference);

  return (
    <div className="bg-[#FCFAF9] rounded-xl p-2 shadow-md">
      <div className="flex items-start gap-3">
        <ReviewerAvatar
          reviewerId={review.reviewerId}
          reviewerName={review.reviewerName}
          reviewerAvatarUrl={review.reviewerAvatarUrl}
        />

        <div className="flex-1">
          {reviewerName &&
            (review.reviewerId ? (
              <Link
                href={`/profile/${review.reviewerId}`}
                className="font-semibold text-base text-[#036BC3] hover:underline"
              >
                {reviewerName}
              </Link>
            ) : (
              <p className="font-semibold text-base text-[#036BC3]">
                {reviewerName}
              </p>
            ))}

          <div className="flex items-center gap-2">
            <RatingStars rating={review.rating} size="md" />
            <span className="text-neutral-500 text-sm">
              {new Date(review.createdAt).toLocaleDateString()}
            </span>
          </div>

          {safeOrderRef && (
<p className="text-neutral-400 text-[10px] leading-none">
  Commande : {safeOrderRef}
</p>
          )}

          {safeComment && <p className="mt-2 text-neutral-800">{safeComment}</p>}
        </div>
      </div>
    </div>
  );
}
