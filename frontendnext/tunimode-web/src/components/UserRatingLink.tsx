"use client";

import { useEffect, useState, MouseEvent } from "react";
import { useRouter } from "next/navigation";

import RatingStars from "@/src/components/RatingStars";
import { authClient } from "@/src/services/authClient";

type Props = {
  userId: number;
  fallbackName?: string | null;
  className?: string;
};

export default function UserRatingLink({ userId, fallbackName, className }: Props) {
  const router = useRouter();

  const [name, setName] = useState<string>(fallbackName ?? "");
  const [rating, setRating] = useState<number | null>(null);
  const [reviewsCount, setReviewsCount] = useState<number>(0);

  useEffect(() => {
    authClient.fetchUserProfile(userId).then((profile) => {
      setName(profile.name);
      setRating(profile.rating ?? null);
      setReviewsCount(profile.reviewsCount ?? 0);
    });
  }, [userId]);

  const handleClick = (event: MouseEvent) => {
    event.stopPropagation();
    router.push(`/profile/${userId}`);
  };

  return (
    <div className={`flex items-center gap-3 text-sm ${className ?? ""}`}>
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
          <span className="text-[11px] text-neutral-600">({reviewsCount} avis)</span>
        </div>
      ) : (
        <span className="text-xs text-neutral-500">Aucun avis</span>
      )}
    </div>
  );
}
