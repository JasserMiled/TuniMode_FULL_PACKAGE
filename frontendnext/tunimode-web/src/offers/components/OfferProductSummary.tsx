import type { ReactNode } from "react";

import ListingCard from "@/src/components/ListingCard";
import type { Listing } from "@/src/models/Listing";

type OfferProductSummaryProps = {
  listing: Listing;
  title: string;
  children?: ReactNode;
};

const OfferProductSummary = ({
  listing,
  title,
  children,
}: OfferProductSummaryProps) => (
  <div className="flex flex-col lg:flex-row gap-6">
    <div className="w-full lg:w-[160px] flex justify-center">
      <div className="w-[140px]">
        <ListingCard listing={listing} miniature />
      </div>
    </div>

    <div className="flex-1 space-y-4">
      <div className="flex items-center gap-3 flex-wrap">
        <h2 className="text-lg font-semibold">{title}</h2>
      </div>
      {children}
    </div>
  </div>
);

export default OfferProductSummary;
