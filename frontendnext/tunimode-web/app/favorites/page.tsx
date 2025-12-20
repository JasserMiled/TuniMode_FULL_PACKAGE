"use client";

import { useCallback, useEffect, useState } from "react";

import { Protected } from "@/src/components/app/Protected";
import AppHeader from "@/src/components/AppHeader";
import ListingsGrid from "@/src/components/ListingsGrid";
import TabMenu from "@/src/components/TabMenu";
import VendorCard from "@/src/components/VendorCard";
import { Listing } from "@/src/models/Listing";
import { User } from "@/src/models/User";
import { listingsClient } from "@/src/services/listingsClient";

import { FaHeart } from "react-icons/fa";

const PAGE_SIZE = 15;
const MAX_LISTINGS = 60;

export default function FavoritesPage() {
  const [listings, setListings] = useState<Listing[]>([]);
  const [sellers, setSellers] = useState<User[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] =
    useState<"listings" | "sellers">("listings");
  const [listingsLoading, setListingsLoading] = useState(false);
  const [hasMoreListings, setHasMoreListings] = useState(false);
  const [page, setPage] = useState(0);

  const loadFavoriteListingsPage = useCallback(
    async (pageToLoad: number) => {
      setListingsLoading(true);

      try {
        const data = await listingsClient.fetchFavorites({
          limit: PAGE_SIZE,
          offset: pageToLoad * PAGE_SIZE,
        });

        setListings((prev) =>
          pageToLoad === 0 ? data.listings : [...prev, ...data.listings]
        );

        if (pageToLoad === 0) {
          setSellers(data.sellers);
        }

        const reachedMax = (pageToLoad + 1) * PAGE_SIZE >= MAX_LISTINGS;

        setHasMoreListings(
          data.listings.length === PAGE_SIZE && !reachedMax
        );
        setError(null);
      } catch (error) {
        if (pageToLoad === 0) {
          setListings([]);
          setSellers([]);
        }

        setHasMoreListings(false);
        setError(
          error instanceof Error
            ? error.message
            : "Impossible de charger vos favoris"
        );
      } finally {
        setListingsLoading(false);
      }
    },
    []
  );

  useEffect(() => {
    setPage(0);
    void loadFavoriteListingsPage(0);
  }, [loadFavoriteListingsPage]);

  const handleLoadMoreListings = () => {
    if (listingsLoading || !hasMoreListings) return;

    const nextPage = page + 1;
    setPage(nextPage);
    void loadFavoriteListingsPage(nextPage);
  };

  // REMOVE LISTING
  const removeListing = async (id: number) => {
    try {
      await listingsClient.removeFavoriteListing(id);
      setPage(0);
      await loadFavoriteListingsPage(0);
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Impossible de mettre à jour vos favoris"
      );
    }
  };

  // REMOVE SELLER
  const removeSeller = async (id: number) => {
    try {
      await listingsClient.removeFavoriteSeller(id);
      setSellers((prev) => prev.filter((seller) => seller.id !== id));
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Impossible de mettre à jour vos vendeurs favoris"
      );
    }
  };

  return (
    <Protected>
      <main className="bg-gray-50 min-h-screen">
        <AppHeader />

        <div className="max-w-6xl mx-auto px-4 py-8">
          <h1 className="text-2xl font-semibold mb-6">Mes favoris</h1>

          {error && <p className="text-red-600 mb-4">{error}</p>}

          <TabMenu
            className="mb-6"
            activeKey={activeTab}
            onChange={setActiveTab}
            tabs={[
              { key: "listings", label: "Annonces" },
              { key: "sellers", label: "Vendeurs" },
            ]}
          />

          {/* LISTINGS (annonces favorites) */}
          {activeTab === "listings" && (
            <>
              {listingsLoading && listings.length === 0 ? (
                <p className="text-neutral-500 py-6">Chargement...</p>
              ) : listings.length === 0 ? (
                <p className="text-neutral-500 py-6">
                  Aucune annonce dans vos favoris.
                </p>
              ) : (
                <>
                  <ListingsGrid
                    listings={listings}
                    columns={{ base: 2, sm: 3, md: 4, lg: 5 }}
                    renderOverlay={(listing) => (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          removeListing(listing.id);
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

          {/* SELLERS (vendeurs favoris) */}
          {activeTab === "sellers" && (
            <>
              {sellers.length === 0 ? (
                <p className="text-neutral-500 py-6">
                  Aucun vendeur enregistré en favori.
                </p>
              ) : (
                <div className="space-y-4">
                  {sellers.map((seller) => (
                    <div key={seller.id} className="relative">
                      <VendorCard
                        userId={seller.id}
                        sellerId={seller.sellerId ?? undefined}
                        name={seller.name}
                        avatarUrl={seller.avatarUrl}
                        address={seller.address ?? null}
                        padding="p-4"
                      />

                      <button
                        onClick={(event) => {
                          event.stopPropagation();
                          removeSeller(seller.id);
                        }}
                        className="absolute top-4 right-4 text-red-600 hover:scale-110 transition"
                        title="Retirer ce vendeur"
                        aria-label="Retirer ce vendeur"
                      >
                        <FaHeart size={20} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </main>
    </Protected>
  );
}
