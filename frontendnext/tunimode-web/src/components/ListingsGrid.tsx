"use client";

import { type ReactNode } from "react";
import ListingCard from "./ListingCard";
import { Listing } from "@/src/models/Listing";
import clsx from "clsx";

type BreakpointConfig = {
  base?: number;
  sm?: number;
  md?: number;
  lg?: number;
  xl?: number;
};

type ListingsGridProps = {
  listings: Listing[];
  columns?: BreakpointConfig;
  rows?: BreakpointConfig;
  className?: string;
  renderOverlay?: (listing: Listing) => ReactNode;
  onCardClick?: (listing: Listing) => void;
  getCardState?: (
    listing: Listing
  ) => { disabled?: boolean; disabledLabel?: string } | undefined;
};

const COL_MAP: Record<number, string> = {
  1: "grid-cols-1",
  2: "grid-cols-2",
  3: "grid-cols-3",
  4: "grid-cols-4",
  5: "grid-cols-5",
  6: "grid-cols-6",
};

export default function ListingsGrid({
  listings,
  columns,
  className,
  renderOverlay,
  onCardClick,
  getCardState,
}: ListingsGridProps) {
  const breakpointClasses = columns
    ? Object.entries(columns).map(([bp, cols]) => {
        const className = cols ? COL_MAP[cols] : undefined;
        if (!className) return null;
        return bp === "base" ? className : `${bp}:${className}`;
      })
    : null;

  const gridClassName = clsx(
    "grid gap-y-2 gap-x-4 justify-items-stretch",
    breakpointClasses?.filter(Boolean),
    !breakpointClasses && "[grid-template-columns:repeat(auto-fill,minmax(180px,1fr))]",
    className
  );

  return (
    <div className={gridClassName}>
      {listings.map((listing) => {
        const cardState = getCardState?.(listing) ?? {};

        return (
          <ListingCard
            key={listing.id}
            listing={listing}
            overlay={renderOverlay?.(listing)}
            disabled={cardState.disabled}
            disabledLabel={cardState.disabledLabel}
            onClick={onCardClick ? () => onCardClick(listing) : undefined}
          />
        );
      })}
    </div>
  );
}
