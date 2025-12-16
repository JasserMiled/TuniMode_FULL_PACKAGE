"use client";

import { KeyboardEvent } from "react";
import { useRouter } from "next/navigation";
import RatingStars from "@/src/components/RatingStars";

type Props = {
  clientId: number;
  name?: string;
  avatarUrl?: string | null;
  rating?: number | null;
  reviewsCount?: number;
  avatarSize?: number;
  padding?: string;
};

export default function ClientCard({
  clientId,
  name,
  avatarUrl,
  rating,
  reviewsCount = 0,
  avatarSize = 80,
  padding = "p-5",
}: Props) {
  const router = useRouter();

  const goToClientProfile = () => {
    router.push(`/profile/${clientId}`);
  };

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={goToClientProfile}
      className={`bg-white rounded-xl shadow-md flex items-center justify-between ${padding} cursor-pointer`}
    >
      <div className="flex items-center gap-4">
        <div
          className="rounded-full bg-neutral-200 overflow-hidden flex items-center justify-center"
          style={{ width: avatarSize, height: avatarSize }}
        >
          {avatarUrl ? (
            <img src={avatarUrl} className="w-full h-full object-cover" />
          ) : (
            <span className="text-3xl">👤</span>
          )}
        </div>

        <div>
          <h1 className="font-semibold">{name}</h1>

          {rating !== null ? (
            <div className="flex items-center gap-2 text-sm text-neutral-600">
              <RatingStars rating={rating} />
              <span>({reviewsCount} avis)</span>
            </div>
          ) : (
            <p className="text-neutral-500">Aucun avis</p>
          )}
        </div>
      </div>
    </div>
  );
}
