"use client";

import { memo, type SyntheticEvent } from "react";
import type { Listing } from "@/src/models/Listing";
import ListingCard from "@/src/components/ListingCard";

type Props = {
  listing: Listing | null | undefined;
  onStopPropagation: (event: SyntheticEvent) => void;
};

const OrderListingPreview = memo(function OrderListingPreview({
  listing,
  onStopPropagation,
}: Props) {
  return (
    <div className="order-1 lg:order-2 w-full lg:w-[120px] flex items-start lg:items-center justify-center lg:justify-end">
      <div onClick={onStopPropagation}>
        {listing ? (
          <div className="w-[100px] shrink-0" onClick={onStopPropagation}>
            <ListingCard listing={listing} miniature />
          </div>
        ) : (
          <div className="text-sm text-gray-500 italic">Annonce supprimée</div>
        )}
      </div>
    </div>
  );
});

export default OrderListingPreview;
