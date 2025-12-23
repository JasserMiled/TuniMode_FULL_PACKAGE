"use client";

import { useMemo, useState } from "react";

import { Listing } from "@/src/models/Listing";
import { Protected } from "@/src/components/app/Protected";
import AppHeader from "@/src/components/AppHeader";
import ListingsGrid from "@/src/components/ListingsGrid";
import TabMenu from "@/src/components/TabMenu";
import { listingsClient } from "@/src/services/listingsClient";
import { useInfiniteQuery } from "@tanstack/react-query";
import { queryKeys } from "@/src/services/queryKeys";
import { useAuth } from "@/src/context/AuthContext";

const PAGE_SIZE = 15;
const MAX_LISTINGS = 60;

export default function MyListingsPage() {
  const [activeTab, setActiveTab] =
    useState<"online" | "deleted">("online");
  const { user } = useAuth();
  const myListingsQuery = useInfiniteQuery({
    queryKey: queryKeys.listings({ scope: "my-listings", userId: user?.id }),
    enabled: !!user?.id,
    initialPageParam: 0,
    queryFn: ({ pageParam }) =>
      listingsClient.fetchMyListings(user?.id, {
        limit: PAGE_SIZE,
        offset: Number(pageParam) || 0,
      }),
    getNextPageParam: (lastPage, pages) => {
      const loaded = pages.reduce((sum, page) => sum + page.length, 0);
      const reachedMax = loaded >= MAX_LISTINGS;
      if (reachedMax || lastPage.length < PAGE_SIZE) return undefined;
      return loaded;
    },
  });

  const listings = useMemo(
    () => (myListingsQuery.data?.pages ?? []).flat(),
    [myListingsQuery.data?.pages]
  );

  const listingsLoading = myListingsQuery.isLoading;
  const hasMoreListings =
    (myListingsQuery.hasNextPage ?? false) && listings.length < MAX_LISTINGS;
  const loadMoreLoading = myListingsQuery.isFetchingNextPage;
  const error =
    myListingsQuery.error instanceof Error
      ? myListingsQuery.error.message
      : null;

  const handleLoadMoreListings = () => {
    if (loadMoreLoading || !hasMoreListings) return;
    void myListingsQuery.fetchNextPage();
  };

  const onlineListings = listings.filter(
    (listing) => !listing.isDeleted
  );

  const deletedListings = listings.filter(
    (listing) => listing.isDeleted
  );

  return (
    <Protected>
          <main className="bg-background text-foreground min-h-screen">

        <AppHeader />

        <div className="max-w-6xl mx-auto px-4 py-8">
          {/* ✅ TITLE */}
          <h1 className="text-2xl font-semibold mb-6">
            Mes annonces
          </h1>

          {error && (
            <p className="text-red-600 mb-4">
              {error}
            </p>
          )}

          {/* ✅ TAB BAR (EN LIGNE / SUPPRIMÉE) */}
          <TabMenu
            className="mb-6"
            activeKey={activeTab}
            onChange={setActiveTab}
            tabs={[
              { key: "online", label: "En ligne" },
              { key: "deleted", label: "Supprimée" },
            ]}
          />

          {/* ========================= */}
          {/* ✅ TAB EN LIGNE */}
          {/* ========================= */}
          {activeTab === "online" && (
            <>
              {listingsLoading && onlineListings.length === 0 ? (
                <p className="text-neutral-500 py-6">Chargement...</p>
              ) : onlineListings.length === 0 ? (
                <p className="text-neutral-500 py-6">
                  Aucune annonce en ligne pour le moment.
                </p>
              ) : (
                <>
                  <ListingsGrid
                    listings={onlineListings}
                    columns={{ base: 2, sm: 3, md: 4, lg: 5 }}
                    rows={{ base: 2, sm: 2, md: 2, lg: 2 }}
                  />

                  {(hasMoreListings || loadMoreLoading) && (
                    <div className="flex justify-center mt-8">
                      <button
                        onClick={handleLoadMoreListings}
                        disabled={listingsLoading || loadMoreLoading}
                        className="px-6 py-3 rounded-full border border-neutral-900 text-neutral-900 font-medium hover:bg-neutral-900 hover:text-white transition disabled:opacity-50"
                      >
                        {loadMoreLoading ? "Chargement..." : "Voir plus"}
                      </button>
                    </div>
                  )}
                </>
              )}
            </>
          )}

          {/* ========================= */}
          {/* ✅ TAB SUPPRIMÉE */}
          {/* ========================= */}
          {activeTab === "deleted" && (
            <>
              {listingsLoading && deletedListings.length === 0 ? (
                <p className="text-neutral-500 py-6">Chargement...</p>
              ) : deletedListings.length === 0 ? (
                <p className="text-neutral-500 py-6">
                  Aucune annonce supprimée.
                </p>
              ) : (
                <>
                  <ListingsGrid
                    listings={deletedListings}
                    columns={{ base: 2, sm: 3, md: 4, lg: 5 }}
                    rows={{ base: 2, sm: 2, md: 2, lg: 2 }}
                  />

                  {(hasMoreListings || loadMoreLoading) && (
                    <div className="flex justify-center mt-8">
                      <button
                        onClick={handleLoadMoreListings}
                        disabled={listingsLoading || loadMoreLoading}
                        className="px-6 py-3 rounded-full border border-neutral-900 text-neutral-900 font-medium hover:bg-neutral-900 hover:text-white transition disabled:opacity-50"
                      >
                        {loadMoreLoading ? "Chargement..." : "Voir plus"}
                      </button>
                    </div>
                  )}
                </>
              )}
            </>
          )}
        </div>
      </main>
    </Protected>
  );
}
