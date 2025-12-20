"use client";

import { useCallback, useEffect, useState } from "react";

import { Listing } from "@/src/models/Listing";
import { Protected } from "@/src/components/app/Protected";
import AppHeader from "@/src/components/AppHeader";
import ListingsGrid from "@/src/components/ListingsGrid";
import TabMenu from "@/src/components/TabMenu";
import { listingsClient } from "@/src/services/listingsClient";

const PAGE_SIZE = 15;
const MAX_LISTINGS = 60;

export default function MyListingsPage() {
  const [listings, setListings] = useState<Listing[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] =
    useState<"online" | "deleted">("online");
  const [listingsLoading, setListingsLoading] = useState(false);
  const [hasMoreListings, setHasMoreListings] = useState(false);
  const [page, setPage] = useState(0);

  const loadMyListingsPage = useCallback(async (pageToLoad: number) => {
    setListingsLoading(true);

    try {
      const data = await listingsClient.fetchMyListings({
        limit: PAGE_SIZE,
        offset: pageToLoad * PAGE_SIZE,
      });

      setListings((prev) =>
        pageToLoad === 0 ? data : [...prev, ...data]
      );

      const reachedMax = (pageToLoad + 1) * PAGE_SIZE >= MAX_LISTINGS;

      setHasMoreListings(data.length === PAGE_SIZE && !reachedMax);
      setError(null);
    } catch (error) {
      if (pageToLoad === 0) {
        setListings([]);
      }

      setHasMoreListings(false);
      setError(
        error instanceof Error
          ? error.message
          : "Impossible de charger vos annonces"
      );
    } finally {
      setListingsLoading(false);
    }
  }, []);

  useEffect(() => {
    setPage(0);
    void loadMyListingsPage(0);
  }, [loadMyListingsPage]);

  const handleLoadMoreListings = () => {
    if (listingsLoading || !hasMoreListings) return;

    const nextPage = page + 1;
    setPage(nextPage);
    void loadMyListingsPage(nextPage);
  };

  const onlineListings = listings.filter(
    (listing) => !listing.isDeleted
  );

  const deletedListings = listings.filter(
    (listing) => listing.isDeleted
  );

  return (
    <Protected>
      <main className="bg-gray-50 min-h-screen">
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

                  {(hasMoreListings || listingsLoading) && (
                    <div className="flex justify-center mt-8">
                      <button
                        onClick={handleLoadMoreListings}
                        disabled={listingsLoading}
                        className="px-6 py-3 rounded-full border border-neutral-900 text-neutral-900 font-medium hover:bg-neutral-900 hover:text-white transition disabled:opacity-50"
                      >
                        {listingsLoading ? "Chargement..." : "Voir plus"}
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

                  {(hasMoreListings || listingsLoading) && (
                    <div className="flex justify-center mt-8">
                      <button
                        onClick={handleLoadMoreListings}
                        disabled={listingsLoading}
                        className="px-6 py-3 rounded-full border border-neutral-900 text-neutral-900 font-medium hover:bg-neutral-900 hover:text-white transition disabled:opacity-50"
                      >
                        {listingsLoading ? "Chargement..." : "Voir plus"}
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
