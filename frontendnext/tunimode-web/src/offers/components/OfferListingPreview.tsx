"use client";

import { memo } from "react";
import type { MouseEvent } from "react";
import type { Listing } from "@/src/models/Listing";
import ListingCard from "@/src/components/ListingCard";

type OfferListingPreviewProps = {
  listing: Listing;
  onStopPropagation: (event: MouseEvent<HTMLElement>) => void;
};

function OfferListingPreview({
  listing,
  onStopPropagation,
}: OfferListingPreviewProps) {
  return (
    <div className="order-1 lg:order-2 w-full lg:w-[120px] flex items-start lg:items-center justify-center lg:justify-end">
      <div className="w-[100px] shrink-0" onClick={onStopPropagation}>
        <ListingCard listing={listing} miniature />
      </div>
    </div>
  );
}

export default memo(OfferListingPreview);
