import React from "react";
import ListingsGrid from "@/src/components/ListingsGrid";
import { Listing } from "@/src/models/Listing";

type SellerOtherListingsSectionProps = {
  listings: Listing[];
};

export default function SellerOtherListingsSection({
  listings,
}: SellerOtherListingsSectionProps) {
  if (listings.length === 0) return null;

  return (
    <div className="mt-16">
      <h2 className="text-xl font-semibold mb-4">
        Autres articles du vendeur
      </h2>

      <div className="w-full flex justify-center">
        <div className="scale-[1] origin-top">
          <ListingsGrid
            listings={listings}
                    columns={{ base: 2, sm: 3, md: 4, lg: 5 }}
                    rows={{ base: 2, sm: 2, md: 2, lg: 2 }}
          />
        </div>
      </div>
    </div>
  );
}
