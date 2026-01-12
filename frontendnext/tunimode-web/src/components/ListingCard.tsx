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
  compact?: boolean;
};

export default function ListingCard({
  listing,
  overlay,
  disabled = false,
  disabledLabel,
  onClick,
  compact = false,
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

  return (
    <article
      onClick={handleCardClick}
      className={clsx(
        "relative border border-neutral-300 rounded-md overflow-hidden bg-white transition shadow-sm hover:shadow",
        "flex flex-col",
        isDisabled ? "cursor-not-allowed opacity-60 grayscale" : "cursor-pointer",
compact ? "w-[160px] min-h-[240px] text-[10px]" : "w-full min-h-[280px]"
      )}
      aria-disabled={isDisabled}
    >
      {overlay && (
        <div
          className="absolute top-2 right-2 z-10"
          onClick={(event) => event.stopPropagation()}
        >
          {overlay}
        </div>
      )}

      {/* IMAGE */}
      <div
        className={clsx(
          "bg-neutral-100 overflow-hidden",
          compact ? "h-[180px]" : "aspect-[4/5]"
        )}
      >
        <img
          src={listing.imageUrl || "/placeholder-listing.svg"}
          alt={safeTitle || "Annonce"}
          className="w-full h-full object-cover"
        />
      </div>

      {/* CONTENT */}
      <div
        className={clsx(
          "flex flex-col justify-between",
          compact ? "p-1 gap-0.5" : "p-2 flex-grow"
        )}
      >
        <div>
          <p className={compact ? "text-[9px] text-neutral-500 truncate" : "text-xs text-neutral-500"}>
            {safeCity || "Tunisie"}
          </p>

          <h3
            className={clsx(
              "font-medium text-neutral-900",
              compact ? "text-[10px] truncate" : "text-sm line-clamp-2"
            )}
          >
            {safeTitle}
          </h3>
        </div>

        <p
          className={clsx(
            "font-semibold text-[#660033]",
            compact ? "text-[10px]" : "text-base mt-1"
          )}
        >
          {listing.price} DT
        </p>
      </div>

      {isDisabled && (
        <div className="pointer-events-none absolute inset-0 bg-white/70 backdrop-blur-[1px] flex items-center justify-center">
          <span className="bg-white/90 text-neutral-700 text-sm font-semibold px-3 py-1 rounded-full shadow">
            {disabledLabel ?? "Indisponible"}
          </span>
        </div>
      )}
    </article>
  );
}
