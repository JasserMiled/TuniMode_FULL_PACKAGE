"use client";

import VendorCard from "@/src/components/VendorCard";
import ClientCard from "@/src/components/ClientCard";
import type { User } from "@/src/models/User";
import { sanitizeText } from "@/src/utils/sanitize";

interface ProfileHeaderProps {
  user: User;
  isCurrentUser: boolean;
  fallbackReviewsCount: number;
}

export function ProfileHeader({
  user,
  isCurrentUser,
  fallbackReviewsCount,
}: ProfileHeaderProps) {

  const safeUserName = sanitizeText(user.name);
  const safeAddress = sanitizeText(user.address);
  const safeCity = sanitizeText(user.city);

  if (user.role === "seller") {
    return (
      <VendorCard
        userId={user.id}
        sellerId={user.sellerId!}
        name={safeUserName}
        avatarUrl={user.avatarUrl}
        rating={user.rating ?? null}
        reviewsCount={user.reviewsCount ?? 0}
        address={safeAddress}
        city={safeCity}
        cityId={user.cityId ?? null}
        showEditButton={isCurrentUser}
        avatarSize={80}
        padding="p-5"
      />
    );
  }

  return (
    <ClientCard
      clientId={user.id}
      name={safeUserName}
      avatarUrl={user.avatarUrl}
      rating={user.rating ?? null}
      reviewsCount={user.reviewsCount ?? fallbackReviewsCount}
      address={safeAddress}
      city={safeCity}
      cityId={user.cityId ?? null}
      avatarSize={80}
      padding="p-5"
      showEditButton={isCurrentUser}
    />
  );
}
