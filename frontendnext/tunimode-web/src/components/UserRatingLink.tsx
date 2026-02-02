"use client";

import { useEffect, useState, MouseEvent } from "react";
import { useRouter } from "next/navigation";

import RatingStars from "@/src/components/RatingStars";
import useUserProfile from "@/src/hooks/useUserProfile";

type Props = {
  userId: number;
  fallbackName?: string | null;
  className?: string;
  layout?: "row" | "column";
};

export default function UserRatingLink({
  userId,
  fallbackName,
  className,
  layout = "row",
}: Props) {
  const router = useRouter();

  const [name, setName] = useState<string>(fallbackName ?? "");
  const [rating, setRating] = useState<number | null>(null);
  const [reviewsCount, setReviewsCount] = useState<number>(0);

  const profile = useUserProfile({ userId });

  useEffect(() => {
    if (!profile) return;
    setName(profile.name);
    setRating(profile.rating ?? null);
    setReviewsCount(profile.reviewsCount ?? 0);
  }, [profile]);

  const handleClick = (event: MouseEvent) => {
    event.stopPropagation();
    router.push(`/profile/${userId}`);
  };

  const isColumn = layout === "column";

  return (
    <div
      className={`
        flex
        ${isColumn ? "flex-col items-start gap-0.5" : "items-center gap-3"}
        text-sm
        ${className ?? ""}
      `}
    >
      <button
        type="button"
        onClick={handleClick}
        className="font-semibold text-blue-700 hover:underline"
      >
        {name || "Utilisateur"}
      </button>

      {rating !== null ? (
        <div className="flex items-center gap-2 text-xs text-neutral-700">
          <RatingStars rating={rating} />
          <span className="text-[11px] text-neutral-600">
            ({reviewsCount})
          </span>
        </div>
      ) : (
        <span className="text-xs text-neutral-500">Aucun avis</span>
      )}
    </div>
  );
}
