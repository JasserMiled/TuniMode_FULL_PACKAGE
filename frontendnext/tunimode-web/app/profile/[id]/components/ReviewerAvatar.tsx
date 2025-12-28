"use client";

import Link from "next/link";

interface ReviewerAvatarProps {
  reviewerId: number;
  reviewerName?: string | null;
  reviewerAvatarUrl?: string | null;
}

const getInitials = (name?: string | null) => {
  if (!name) return "?";

  const parts = name
    .split(" ")
    .map((part) => part.trim())
    .filter(Boolean);

  const initials = parts.map((part) => part[0]?.toUpperCase() ?? "").join("");
  return initials.slice(0, 2) || "?";
};

export function ReviewerAvatar({
  reviewerId,
  reviewerName,
  reviewerAvatarUrl,
}: ReviewerAvatarProps) {
  const initials = getInitials(reviewerName);
  const label = `Voir le profil de ${reviewerName ?? "l'utilisateur"}`;

  if (reviewerId) {
    return (
      <Link
        href={`/profile/${reviewerId}`}
        className="w-20 h-20 rounded-full bg-white border border-neutral-200 flex items-center justify-center overflow-hidden text-sm font-semibold text-neutral-600 hover:shadow"
        aria-label={label}
      >
        {reviewerAvatarUrl ? (
          <img
            src={reviewerAvatarUrl}
            alt={`Avatar de ${reviewerName ?? "l'utilisateur"}`}
            className="w-full h-full object-cover"
          />
        ) : (
          <span>{initials}</span>
        )}
      </Link>
    );
  }

  return (
    <div className="w-10 h-10 rounded-full bg-white border border-neutral-200 flex items-center justify-center overflow-hidden text-sm font-semibold text-neutral-600">
      {reviewerAvatarUrl ? (
        <img
          src={reviewerAvatarUrl}
          alt={`Avatar de ${reviewerName ?? "l'utilisateur"}`}
          className="w-full h-full object-cover"
        />
      ) : (
        <span>{initials}</span>
      )}
    </div>
  );
}
