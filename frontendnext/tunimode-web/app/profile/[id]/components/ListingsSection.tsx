"use client";

import ListingsGrid from "@/src/components/ListingsGrid";
import type { Listing } from "@/src/models/Listing";

interface ListingsSectionProps {
  listings: Listing[];
  isLoading: boolean;
  hasMore: boolean;
  isLoadingMore: boolean;
  onLoadMore: () => void;
}

export function ListingsSection({
  listings,
  isLoading,
  hasMore,
  isLoadingMore,
  onLoadMore,
}: ListingsSectionProps) {
  const isInitialLoading = isLoading && listings.length === 0;
  const isEmpty = !isLoading && listings.length === 0;
  const showLoadMore = hasMore || isLoadingMore;
  const loadMoreLabel = isLoadingMore ? "Chargement..." : "Voir plus";

  if (isInitialLoading) {
    return <p className="text-neutral-500 py-6">Chargement...</p>;
  }

  if (isEmpty) {
    return (
      <p className="text-neutral-500 py-6">
        Cet utilisateur n&apos;a pas encore publié d&apos;annonce.
      </p>
    );
  }

  return (
    <>
      <ListingsGrid
        listings={listings}
        columns={{ base: 2, sm: 3, md: 4, lg: 5 }}
      />

      {showLoadMore && (
        <div className="flex justify-center mt-8">
          <button
            onClick={onLoadMore}
            disabled={isLoading || isLoadingMore}
            className="px-6 py-3 rounded-full border border-neutral-900 text-neutral-900 font-medium hover:bg-neutral-900 hover:text-white transition disabled:opacity-50"
          >
            {loadMoreLabel}
          </button>
        </div>
      )}
    </>
  );
}
