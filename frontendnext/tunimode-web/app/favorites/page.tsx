"use client";

import { useMemo, useState } from "react";

import AppHeader from "@/src/components/AppHeader";
import { Protected } from "@/src/components/app/Protected";

import { FavoritesHeader } from "@/app/favorites/FavoritesHeader";
import { FavoritesTabs } from "@/app/favorites/FavoritesTabs";
import { ListingsFavorites } from "@/app/favorites/ListingsFavorites";
import { SellersFavorites } from "@/app/favorites/SellersFavorites";
import { useFavoritesActions } from "@/app/favorites/hooks/useFavoritesActions";
import { useFavoriteListings } from "@/app/favorites/hooks/useFavoriteListings";
import { useFavoriteSellers } from "@/app/favorites/hooks/useFavoriteSellers";
import { useFavoritesQuery } from "@/app/favorites/hooks/useFavoritesQuery";

const FavoritesPage = () => {
  const [activeTab, setActiveTab] =
    useState<"listings" | "sellers">("listings");
  const {
    pages,
    isLoading,
    isFetchingNextPage,
    hasNextPage,
    fetchNextPage,
    error,
  } = useFavoritesQuery();
  const listings = useFavoriteListings(pages);
  const sellers = useFavoriteSellers(pages);
  const { errorMessage: actionError, removeListing, removeSeller } =
    useFavoritesActions();

  const queryErrorMessage =
    error instanceof Error ? error.message : null;
  const errorMessage = useMemo(
    () => actionError ?? queryErrorMessage,
    [actionError, queryErrorMessage]
  );

  const handleLoadMore = () => {
    if (!hasNextPage || isFetchingNextPage) {
      return;
    }

    void fetchNextPage();
  };

  return (
    <Protected>
      <main className="bg-background text-foreground min-h-screen">
        <AppHeader />

        <div className="max-w-6xl mx-auto px-4 py-8">
          <FavoritesHeader errorMessage={errorMessage} />

          <FavoritesTabs activeTab={activeTab} onChange={setActiveTab} />

          {activeTab === "listings" ? (
            <ListingsFavorites
              listings={listings}
              isLoading={isLoading}
              isFetchingNextPage={isFetchingNextPage}
              hasNextPage={hasNextPage}
              onLoadMore={handleLoadMore}
              onRemoveListing={removeListing}
            />
          ) : (
            <SellersFavorites
              sellers={sellers}
              onRemoveSeller={removeSeller}
            />
          )}
        </div>
      </main>
    </Protected>
  );
};

export default FavoritesPage;
