"use client";

import { useMemo, useState } from "react";

import { Protected } from "@/src/components/app/Protected";
import AppHeader from "@/src/components/AppHeader";
import ListingsGrid from "@/src/components/ListingsGrid";
import TabMenu from "@/src/components/TabMenu";
import VendorCard from "@/src/components/VendorCard";
import { FavoriteCollections } from "@/src/models/Favorite";
import { Listing } from "@/src/models/Listing";
import { User } from "@/src/models/User";
import { listingsClient } from "@/src/services/listingsClient";

import { FaHeart } from "react-icons/fa";
import { useInfiniteQuery, useQueryClient } from "@tanstack/react-query";
import { favoritesQueryOptions } from "@/src/services/queries";
import { queryKeys } from "@/src/services/queryKeys";

const PAGE_SIZE = 15;

export default function FavoritesPage() {
  const [activeTab, setActiveTab] =
    useState<"listings" | "sellers">("listings");
  const queryClient = useQueryClient();
  const [actionError, setActionError] = useState<string | null>(null);

  const favoritesQuery = useInfiniteQuery<FavoriteCollections>({
    ...favoritesQueryOptions({ limit: PAGE_SIZE, offset: 0 }),
    queryKey: queryKeys.favorites({ scope: "listings" }),
    getNextPageParam: (lastPage, pages) => {
      const loadedListings = pages.reduce(
        (sum, page) => sum + page.listings.length,
        0
      );
      const totalListings = lastPage.listingsTotal;
      const pageSize = lastPage.listingsPageSize ?? PAGE_SIZE;

      if (typeof totalListings === "number") {
        if (loadedListings >= totalListings) return undefined;
      } else if (lastPage.listings.length < pageSize) {
        return undefined;
      }

      return loadedListings;
    },
    initialPageParam: 0,
    queryFn: ({ pageParam }) =>
      listingsClient.fetchFavorites({
        limit: PAGE_SIZE,
        offset: Number(pageParam) || 0,
      }),
  });

  const listings = useMemo(
    () => (favoritesQuery.data?.pages ?? []).flatMap((page) => page.listings),
    [favoritesQuery.data?.pages]
  );

  const sellers = useMemo(() => {
    const map = new Map<number, User>();
    favoritesQuery.data?.pages.forEach((page) => {
      page.sellers.forEach((seller) => {
        if (!map.has(seller.id)) {
          map.set(seller.id, seller);
        }
      });
    });
    return Array.from(map.values());
  }, [favoritesQuery.data?.pages]);

  const listingsLoading = favoritesQuery.isLoading;
  const loadMoreLoading = favoritesQuery.isFetchingNextPage;
  const lastFavoritesPage = favoritesQuery.data?.pages
    ? favoritesQuery.data.pages[favoritesQuery.data.pages.length - 1]
    : undefined;
  const totalListings = lastFavoritesPage?.listingsTotal;
  const hasMoreListings =
    (favoritesQuery.hasNextPage ?? false) &&
    (typeof totalListings === "number"
      ? listings.length < totalListings
      : true);
  const error =
    favoritesQuery.error instanceof Error
      ? favoritesQuery.error.message
      : null;
  const errorMessage = actionError ?? error;

  const handleLoadMoreListings = () => {
    if (loadMoreLoading || !hasMoreListings) return;
    void favoritesQuery.fetchNextPage();
  };

  // REMOVE LISTING
  const removeListing = async (id: number) => {
    try {
      await listingsClient.removeFavoriteListing(id);
      await queryClient.invalidateQueries({
        queryKey: queryKeys.favorites({ scope: "listings" }),
      });
      setActionError(null);
    } catch (error) {
      setActionError(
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
      await queryClient.invalidateQueries({
        queryKey: queryKeys.favorites({ scope: "listings" }),
      });
      setActionError(null);
    } catch (error) {
      setActionError(
        error instanceof Error
          ? error.message
          : "Impossible de mettre à jour vos vendeurs favoris"
      );
    }
  };

  return (
    <Protected>
          <main className="bg-background text-foreground min-h-screen">

        <AppHeader />

        <div className="max-w-6xl mx-auto px-4 py-8">
          <h1 className="text-2xl font-semibold mb-6">Mes favoris</h1>

          {errorMessage && <p className="text-red-600 mb-4">{errorMessage}</p>}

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

                  {(hasMoreListings || loadMoreLoading) && (
                    <div className="flex justify-center mt-8">
                      <button
                        onClick={handleLoadMoreListings}
                        disabled={loadMoreLoading || listingsLoading}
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
