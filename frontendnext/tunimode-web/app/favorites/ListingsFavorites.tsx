"use client";

import { memo, useMemo } from "react";
import { FaHeart } from "react-icons/fa";

import ListingsGrid from "@/src/components/ListingsGrid";
import { Listing } from "@/src/models/Listing";

type ListingsFavoritesProps = {
  listings: Listing[];
  isLoading: boolean;
  isFetchingNextPage: boolean;
  hasNextPage: boolean;
  onLoadMore: () => void;
  onRemoveListing: (listingId: number) => void;
};

const ListingsFavoritesComponent = ({
  listings,
  isLoading,
  isFetchingNextPage,
  hasNextPage,
  onLoadMore,
  onRemoveListing,
}: ListingsFavoritesProps) => {
  const isEmpty = listings.length === 0;
  const showLoading = isLoading && isEmpty;
  const showLoadMore = hasNextPage || isFetchingNextPage;
  const disableLoadMore = isLoading || isFetchingNextPage;

  const listingsContent = useMemo(() => {
    if (showLoading) {
      return <p className="text-neutral-500 py-6">Chargement...</p>;
    }

    if (isEmpty) {
      return (
        <p className="text-neutral-500 py-6">
          Aucune annonce dans vos favoris.
        </p>
      );
    }

    return (
      <ListingsGrid
        listings={listings}
        columns={{ base: 2, sm: 3, md: 4, lg: 5 }}
        renderOverlay={(listing) => (
          <button
            onClick={(event) => {
              event.stopPropagation();
              onRemoveListing(listing.id);
            }}
            className="hover:scale-125 transition"
            title="Retirer des favoris"
          >
            <FaHeart className="text-red-600 drop-shadow" size={18} />
          </button>
        )}
        getCardState={(listing) =>
          listing.isDeleted
            ? { disabled: true, disabledLabel: "Annonce supprimée" }
            : {}
        }
      />
    );
  }, [isEmpty, listings, onRemoveListing, showLoading]);

  return (
    <>
      {listingsContent}
      {showLoadMore ? (
        <div className="flex justify-center mt-8">
          <button
            onClick={onLoadMore}
            disabled={disableLoadMore}
            className="px-6 py-3 rounded-full border border-neutral-900 text-neutral-900 font-medium hover:bg-neutral-900 hover:text-white transition disabled:opacity-50"
          >
            {isFetchingNextPage ? "Chargement..." : "Voir plus"}
          </button>
        </div>
      ) : null}
    </>
  );
};

export const ListingsFavorites = memo(ListingsFavoritesComponent);
