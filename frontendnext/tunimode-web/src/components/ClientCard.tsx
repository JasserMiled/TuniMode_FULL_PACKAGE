"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Button from "@/src/components/Button";
import RatingStars from "@/src/components/RatingStars";
import { authClient } from "@/src/services/authClient";
import { sanitizeText } from "@/src/utils/sanitize";

type Props = {
  clientId: number;
  name?: string;
  avatarUrl?: string | null;
  rating?: number | null;
  reviewsCount?: number;
  address?: string | null;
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
  avatarSize = 80,
  padding = "p-5",
  showEditButton = false,
}: Props) {
  const router = useRouter();

  const [clientName, setClientName] = useState<string>(sanitizeText(name));
  const [clientAvatar, setClientAvatar] = useState<string | null>(avatarUrl ?? null);
  const [clientRating, setClientRating] = useState<number | null>(rating ?? null);
  const [clientReviews, setClientReviews] = useState<number>(reviewsCount ?? 0);
  const [clientAddress, setClientAddress] = useState<string>(sanitizeText(address));

  useEffect(() => {
    authClient.fetchUserProfile(clientId).then((profile) => {
      setClientName(sanitizeText(profile.name));
      setClientAvatar(profile.avatarUrl ?? null);
      setClientRating(profile.rating ?? null);
      setClientReviews(profile.reviewsCount ?? 0);
      setClientAddress(sanitizeText(profile.address));
    });
  }, [clientId]);

  useEffect(() => {
    setClientName((prev) => sanitizeText(name) || prev);
    setClientAvatar(avatarUrl ?? null);
    setClientRating(rating ?? null);
    setClientReviews(reviewsCount ?? 0);
    setClientAddress((prev) => sanitizeText(address) || prev);
  }, [address, avatarUrl, name, rating, reviewsCount]);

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
          {clientAvatar ? (
            <img src={clientAvatar} className="w-full h-full object-cover" />
          ) : (
            <span className="text-3xl">👤</span>
          )}
        </div>

        <div>
          <h1 className="font-semibold">{clientName}</h1>

        {clientRating !== null ? (
          <div className="flex items-center gap-2 text-sm text-neutral-600">
            <RatingStars rating={clientRating} />
            <span>({clientReviews} avis)</span>
          </div>
        ) : (
          <p className="text-neutral-500">Aucun avis</p>
        )}

        <p className="text-neutral-500">
          📍 {clientAddress || "Adresse non renseignée"}
        </p>
      </div>
      </div>

      {showEditButton && (
        <Button
          variant="secondary"
          size="sm"
          className="px-4 py-2"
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
