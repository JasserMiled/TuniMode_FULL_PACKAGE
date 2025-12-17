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
};

export default function ListingCard({
  listing,
  overlay,
  disabled = false,
  disabledLabel,
  onClick,
}: ListingCardProps) {
  const router = useRouter();

  const handleClick = () => {
    if (disabled) return;
    if (onClick) {
      onClick(listing);
      return;
    }
    router.push(`/listing/${listing.id}`);
  };

  return (
    <article
      onClick={handleClick}
      aria-disabled={disabled}
      className={clsx(
        "border border-neutral-300 rounded-md overflow-hidden",
        "shadow-sm hover:shadow transition flex flex-col bg-white w-full max-w-full",
        "min-h-[280px] m-1",
        disabled ? "cursor-not-allowed opacity-60" : "cursor-pointer"
      )}
    >
      {/* IMAGE */}
      <div className="relative aspect-[4/5] bg-neutral-100">
        <img
          src={listing.imageUrl || "/placeholder-listing.svg"}
          alt={listing.title}
          className={clsx("w-full h-full object-cover", disabled && "grayscale")}
        />

        {overlay && <div className="absolute top-2 right-2 z-10">{overlay}</div>}

        {disabled && (
          <div className="absolute inset-0 bg-white/60 backdrop-blur-[1px] flex items-center justify-center px-2 text-center text-sm font-medium text-neutral-700 pointer-events-none">
            {disabledLabel || "Annonce supprimée"}
          </div>
        )}
      </div>

      {/* CONTENT */}
      <div className="p-2 flex flex-col flex-grow justify-between">
        <div>
          <p className="text-xs text-neutral-500">{listing.city || "Tunisie"}</p>

          <h3 className="font-medium text-sm text-neutral-900 line-clamp-2">
            {listing.title}
          </h3>
        </div>

        <p className="text-[#036BC3] font-semibold text-base mt-1">{listing.price} DT</p>
      </div>
    </article>
  );
}
