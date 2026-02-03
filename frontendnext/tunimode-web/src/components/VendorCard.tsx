"use client";

import { KeyboardEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Button from "@/src/components/Button";
import RatingStars from "@/src/components/RatingStars";
import useUserProfile from "@/src/hooks/useUserProfile";
import { useCityPathLabel } from "@/src/hooks/useCityPathLabel";
import { CheckBadgeIcon, Cog6ToothIcon } from "@heroicons/react/24/solid";
import { sanitizeText } from "@/src/utils/sanitize";

type Props = {
  userId: number;
  sellerId?: number;
  name?: string;
  avatarUrl?: string | null;
  rating?: number | null;
  reviewsCount?: number;
  address?: string | null;
  city?: string | null;
  cityId?: number | null;
  showEditButton?: boolean;
  avatarSize?: number;
  padding?: string;
  isVerified?: boolean;
};

export default function VendorCard({
  userId,
  name,
  avatarUrl,
  rating,
  reviewsCount,
  address,
  city,
  cityId,
  showEditButton = false,
  avatarSize = 80,
  padding = "p-5",
  isVerified = false,
}: Props) {
  const router = useRouter();

  const [avatar, setAvatar] = useState<string | null>(avatarUrl ?? null);
  const [sellerRating, setSellerRating] = useState<number | null>(rating ?? null);
  const [sellerReviews, setSellerReviews] = useState<number>(reviewsCount ?? 0);
  const [sellerAddress, setSellerAddress] = useState<string | null>(
    sanitizeText(address) || null
  );
  const [sellerCity, setSellerCity] = useState<string | null>(
    sanitizeText(city) || null
  );
  const [sellerName, setSellerName] = useState<string>(sanitizeText(name));
  const [sellerVerified, setSellerVerified] = useState<boolean>(isVerified);

  const profile = useUserProfile({ userId, validateId: true });
  const resolvedCityId = cityId ?? profile?.cityId ?? null;
  const cityLabel = useCityPathLabel(resolvedCityId);
  const resolvedCityLabel = cityLabel.value ?? sellerCity ?? null;
  const fullAddress = [sellerAddress, resolvedCityLabel].filter(Boolean).join(", ");

  // Fetch basic profile + avatar
  useEffect(() => {
    if (!profile) return;
    setSellerName(sanitizeText(profile.name));
    setSellerAddress(sanitizeText(profile.address));
    setSellerCity(sanitizeText(profile.city));
    setAvatar(profile.avatarUrl ?? null);
    setSellerRating(profile.rating ?? null);
    setSellerReviews(profile.reviewsCount ?? 0);
    setSellerVerified(Boolean(profile.isVerified));
  }, [profile]);

  // FETCH REVIEWS TO COMPUTE RATING  ← MISSING BEFORE
  useEffect(() => {
    setSellerRating(rating ?? null);
    setSellerReviews(reviewsCount ?? 0);
    setSellerName((prev) => sanitizeText(name) || prev);
    setSellerAddress((prev) => sanitizeText(address) || prev);
    setSellerCity((prev) => sanitizeText(city) || prev);
    setSellerVerified(isVerified);
  }, [address, city, isVerified, name, rating, reviewsCount]);

  const goToSellerProfile = () => {
    router.push(`/profile/${userId}`);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      goToSellerProfile();
    }
  };

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={goToSellerProfile}
      onKeyDown={handleKeyDown}
      className={`
        relative
        bg-white rounded-xl shadow-md
        flex items-center justify-between
        ${padding}
        cursor-pointer
      `}
    >
      {/* ⚙️ MOBILE ONLY */}
      {showEditButton && (
        <button
          className="
            sm:hidden
            absolute top-3 right-3
            z-10
            text-[#660033]
            hover:opacity-80
          "
          aria-label="Modifier le profil"
          onClick={(event) => {
            event.stopPropagation();
            router.push("/account/settings");
          }}
        >
          <Cog6ToothIcon className="w-6 h-6" />
        </button>
      )}

      {/* LEFT CONTENT */}
      <div className="flex items-center gap-4">
<div
  className="flex-shrink-0 rounded-full overflow-hidden bg-neutral-200"
  style={{ width: avatarSize, height: avatarSize }}
>
  {avatar ? (
    <img
      src={avatar}
      alt={sellerName}
      className="w-full h-full object-cover rounded-full"
    />
  ) : (
    <div className="w-full h-full flex items-center justify-center">
      <span className="text-3xl">👤</span>
    </div>
  )}
</div>

        <div>
          <div className="flex items-center gap-2">
            <h1 className="font-semibold">{sellerName}</h1>
{sellerVerified && (
  <span
    className="
      inline-flex items-center gap-1
      rounded-full
      bg-blue-50 text-blue-600
      px-2 py-0.5
      text-xs font-medium
    "
    title="Vendeur vérifié"
  >
    <CheckBadgeIcon className="h-4 w-4" />
    Vérifié
  </span>
)}

          </div>

          {sellerRating !== null ? (
            <div className="flex items-center gap-2 text-sm text-neutral-600">
              <RatingStars rating={sellerRating} />
              <span>({sellerReviews})</span>
            </div>
          ) : (
            <p className="text-neutral-500 text-xs sm:text-sm md:text-base">Aucun avis</p>
          )}

          <p className="text-neutral-500 text-xs sm:text-sm md:text-base">
            📍 {fullAddress || "Adresse non renseignée"}
          </p>
        </div>
      </div>

      {/* DESKTOP BUTTON */}
      {showEditButton && (
        <Button
          variant="secondary"
          size="sm"
          className="hidden sm:flex px-4 py-2"
          onClick={(event) => {
            event.stopPropagation();
            router.push("/account/settings");
          }}
        >
          Modifier profil
        </Button>
      )}
    </div>
  );
}
