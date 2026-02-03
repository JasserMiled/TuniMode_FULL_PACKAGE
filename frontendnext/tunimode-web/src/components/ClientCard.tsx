"use client";

import { useEffect, useState, KeyboardEvent } from "react";
import { useRouter } from "next/navigation";
import Button from "@/src/components/Button";
import RatingStars from "@/src/components/RatingStars";
import useUserProfile from "@/src/hooks/useUserProfile";
import { useCityPathLabel } from "@/src/hooks/useCityPathLabel";
import { sanitizeText } from "@/src/utils/sanitize";
import { Cog6ToothIcon } from "@heroicons/react/24/solid";

type Props = {
  clientId: number;
  name?: string;
  avatarUrl?: string | null;
  rating?: number | null;
  reviewsCount?: number;
  address?: string | null;
  city?: string | null;
  cityId?: number | null;
  avatarSize?: number;
  padding?: string;
  showEditButton?: boolean;
};

export default function ClientCard({
  clientId,
  name,
  avatarUrl,
  rating,
  reviewsCount = 0,
  address,
  city,
  cityId,
  avatarSize = 80,
  padding = "p-5",
  showEditButton = false,
}: Props) {

  const router = useRouter();

  const [clientName, setClientName] = useState<string>(sanitizeText(name));
  const [clientAvatar, setClientAvatar] = useState<string | null>(avatarUrl ?? null);
  const [clientRating, setClientRating] = useState<number | null>(rating ?? null);
  const [clientReviews, setClientReviews] = useState<number>(reviewsCount);
  const [clientAddress, setClientAddress] = useState<string>(sanitizeText(address));
  const [clientCity, setClientCity] = useState<string>(sanitizeText(city));

  const profile = useUserProfile({ userId: clientId });
  const resolvedCityId = cityId ?? profile?.cityId ?? null;
  const cityLabel = useCityPathLabel(resolvedCityId);
  const resolvedCityLabel = cityLabel.value ?? clientCity ?? null;
  const fullAddress = [clientAddress, resolvedCityLabel].filter(Boolean).join(", ");

  /* Fetch profile */
  useEffect(() => {
    if (!profile) return;
    setClientName(sanitizeText(profile.name));
    setClientAvatar(profile.avatarUrl ?? null);
    setClientRating(profile.rating ?? null);
    setClientReviews(profile.reviewsCount ?? 0);
    setClientAddress(sanitizeText(profile.address));
    setClientCity(sanitizeText(profile.city));
  }, [profile]);

  /* Sync props updates */
  useEffect(() => {
    setClientName((prev) => sanitizeText(name) || prev);
    setClientAvatar(avatarUrl ?? null);
    setClientRating(rating ?? null);
    setClientReviews(reviewsCount ?? 0);
    setClientAddress((prev) => sanitizeText(address) || prev);
    setClientCity((prev) => sanitizeText(city) || prev);
  }, [name, avatarUrl, rating, reviewsCount, address, city]);

  const goToClientProfile = () => {
    router.push(`/profile/${clientId}`);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      goToClientProfile();
    }
  };

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={goToClientProfile}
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
  {clientAvatar ? (
    <img
      src={clientAvatar}
      alt={clientName}
      className="w-full h-full object-cover rounded-full"
    />
  ) : (
    <div className="w-full h-full flex items-center justify-center">
      <span className="text-3xl">👤</span>
    </div>
  )}
</div>


        <div>
          <h1 className="font-semibold">{clientName}</h1>

          {clientRating !== null ? (
            <div className="flex items-center gap-2 text-sm text-neutral-600">
              <RatingStars rating={clientRating} />
              <span>({clientReviews})</span>
            </div>
          ) : (
            <p className="text-neutral-500 sm:text-sm md:text-base text-xs sm:text-sm md:text-base ">Aucun avis</p>
          )}

<p className="text-neutral-500 text-xs sm:text-sm md:text-base">
  📍 {fullAddress || "Adresse non renseignée"}
</p>
        </div>
      </div>

      {/* DESKTOP ONLY */}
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
