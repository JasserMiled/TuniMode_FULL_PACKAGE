"use client";

import { type ReactNode } from "react";
import { useRouter } from "next/navigation";
import clsx from "clsx";

import { Listing } from "@/src/models/Listing";
import { sanitizeText } from "@/src/utils/sanitize";

type ListingCardProps = {
  listing: Listing;
  overlay?: ReactNode;
  disabled?: boolean;
  disabledLabel?: string;
  onClick?: (listing: Listing) => void;
  compact?: boolean;     // petite card verticale (existant)
  miniature?: boolean;   // vignette commandes (nouveau)
};

export default function ListingCard({
  listing,
  overlay,
  disabled = false,
  disabledLabel,
  onClick,
  compact = false,
  miniature = false,
}: ListingCardProps) {
  const router = useRouter();
  const isDisabled = Boolean(disabled);

  const handleCardClick = () => {
    if (isDisabled) return;

    if (onClick) {
      onClick(listing);
      return;
    }

    router.push(`/listing/${listing.id}`);
  };

  const safeTitle = sanitizeText(listing.title);
  const safeCity = sanitizeText(listing.city);

  // =========================
  // MINIATURE (commandes)
  // =========================
  if (miniature) {
    return (
      <div
        onClick={handleCardClick}
        className={clsx(
          "relative w-[100px] overflow-hidden rounded-md border border-neutral-200 bg-white shadow-sm",
          isDisabled
            ? "cursor-not-allowed opacity-60 grayscale"
            : "cursor-pointer"
        )}
      >
        {/* IMAGE */}
        <div className="h-[90px] bg-neutral-100 overflow-hidden">
          <img
            src={listing.imageUrl || "/placeholder-listing.svg"}
            alt={safeTitle || "Annonce"}
            className="h-full w-full object-cover"
          />
        </div>

        {/* INFOS */}
        <div className="p-1 text-[10px] leading-tight">
          <p className="truncate text-neutral-500">
            {safeCity || "Tunisie"}
          </p>

<p className="truncate font-medium text-neutral-900">
  {safeTitle}
</p>

          <p className="font-semibold text-[#660033]">
            {listing.price} DT
          </p>
        </div>

        {isDisabled && (
          <div className="absolute inset-0 flex items-center justify-center bg-white/70">
            <span className="text-[10px] font-semibold text-neutral-700">
              {disabledLabel ?? "Indisponible"}
            </span>
          </div>
        )}
      </div>
    );
  }

  // =========================
  // CARD COMPACTE (existant)
  // =========================
  if (compact) {
    return (
      <article
        onClick={handleCardClick}
        className={clsx(
          "relative border border-neutral-300 rounded-md overflow-hidden bg-white transition shadow-sm hover:shadow",
          "flex flex-col w-[160px] min-h-[240px] text-[10px]",
          isDisabled
            ? "cursor-not-allowed opacity-60 grayscale"
            : "cursor-pointer"
        )}
        aria-disabled={isDisabled}
      >
        {/* IMAGE */}
        <div className="bg-neutral-100 overflow-hidden h-[180px]">
          <img
            src={listing.imageUrl || "/placeholder-listing.svg"}
            alt={safeTitle || "Annonce"}
            className="w-full h-full object-cover"
          />
        </div>

        {/* CONTENT */}
        <div className="flex flex-col justify-between p-1 gap-0.5">
          <div>
            <p className="text-[9px] text-neutral-500 truncate">
              {safeCity || "Tunisie"}
            </p>

            <h3 className="text-[10px] truncate font-medium text-neutral-900">
              {safeTitle}
            </h3>
          </div>

          <p className="text-[10px] font-semibold text-[#660033]">
            {listing.price} DT
          </p>
        </div>

        {isDisabled && (
          <div className="pointer-events-none absolute inset-0 bg-white/70 backdrop-blur-[1px] flex items-center justify-center">
            <span className="bg-white/90 text-neutral-700 text-[10px] font-semibold px-2 py-0.5 rounded-full shadow">
              {disabledLabel ?? "Indisponible"}
            </span>
          </div>
        )}
      </article>
    );
  }

  // =========================
  // CARD NORMALE (catalogue)
  // =========================
  return (
    <article
      onClick={handleCardClick}
      className={clsx(
        "relative flex flex-col overflow-hidden rounded-md border border-neutral-300 bg-white shadow-sm transition hover:shadow",
        isDisabled
          ? "cursor-not-allowed opacity-60 grayscale"
          : "cursor-pointer"
      )}
      aria-disabled={isDisabled}
    >
      {overlay && (
        <div
          className="absolute right-2 top-2 z-10"
          onClick={(event) => event.stopPropagation()}
        >
          {overlay}
        </div>
      )}

      {/* IMAGE */}
      <div className="aspect-[4/5] overflow-hidden bg-neutral-100">
        <img
          src={listing.imageUrl || "/placeholder-listing.svg"}
          alt={safeTitle || "Annonce"}
          className="h-full w-full object-cover"
        />
      </div>

      {/* CONTENT */}
      <div className="flex flex-grow flex-col justify-between p-2">
        <div>
          <p className="truncate text-xs text-neutral-500">
            {safeCity || "Tunisie"}
          </p>

          <h3 className="line-clamp-2 text-sm font-medium text-neutral-900">
            {safeTitle}
          </h3>
        </div>

        <p className="mt-1 text-base font-semibold text-[#660033]">
          {listing.price} DT
        </p>
      </div>

      {isDisabled && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-white/70 backdrop-blur-[1px]">
          <span className="rounded-full bg-white/90 px-3 py-1 text-sm font-semibold text-neutral-700 shadow">
            {disabledLabel ?? "Indisponible"}
          </span>
        </div>
      )}
    </article>
  );
}
