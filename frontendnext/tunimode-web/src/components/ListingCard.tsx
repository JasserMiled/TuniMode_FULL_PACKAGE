"use client";

import { type ReactNode } from "react";
import { useRouter } from "next/navigation";
import clsx from "clsx";

import { Listing } from "@/src/models/Listing";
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

  return (
    <article
      onClick={() => !disabled && router.push(`/listing/${listing.id}`)}
      className={clsx(
        "border border-neutral-300 rounded-md overflow-hidden bg-white cursor-pointer transition shadow-sm hover:shadow",
        "flex flex-col",
        compact
          ? "w-full min-h-0 text-[10px]"
          : "w-full min-h-[280px]"
      )}
    >
      {/* IMAGE */}
      <div
        className={clsx(
          "bg-neutral-100 overflow-hidden",
          compact ? "h-[80px]" : "aspect-[4/5]"
        )}
      >
        <img
          src={listing.imageUrl || "/placeholder-listing.svg"}
          alt={listing.title}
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
            {listing.city || "Tunisie"}
          </p>

          <h3
            className={clsx(
              "font-medium text-neutral-900",
              compact ? "text-[10px] truncate" : "text-sm line-clamp-2"
            )}
          >
            {listing.title}
          </h3>
        </div>

        <p
          className={clsx(
            "font-semibold text-[#036BC3]",
            compact ? "text-[10px]" : "text-base mt-1"
          )}
        >
          {listing.price} DT
        </p>
      </div>
    </article>
  );
}

