"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";

import { Order } from "@/src/models/Order";
import { Protected } from "@/src/components/app/Protected";
import AppHeader from "@/src/components/AppHeader";
import { useAuth } from "@/src/context/AuthContext";
import TabMenu from "@/src/components/TabMenu";
import ListingCard from "@/src/components/ListingCard";
import { Listing } from "@/src/models/Listing";
import UserRatingLink from "@/src/components/UserRatingLink";
import { ordersClient } from "@/src/services/ordersClient";
import { useQuery, useQueries } from "@tanstack/react-query";
import {
  clientOrdersQueryOptions,
  listingDetailQueryOptions,
  sellerOrdersQueryOptions,
} from "@/src/services/queries";
import { queryKeys } from "@/src/services/queryKeys";

export default function OrdersPage() {
  const PAGE_SIZE = 5;
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<"seller" | "client">("seller");

  const [sellerStatusFilter, setSellerStatusFilter] = useState<string | null>(null);
  const [sellerReferenceFilter, setSellerReferenceFilter] = useState<string>("");
  const [sellerClientFilter, setSellerClientFilter] = useState<string>("");
  const [sellerModeFilter, setSellerModeFilter] = useState<string>("");
  const [clientStatusFilter, setClientStatusFilter] = useState<string | null>(null);
  const [sellerPage, setSellerPage] = useState(1);
  const [clientPage, setClientPage] = useState(1);

  const router = useRouter();

  const isSeller = user?.role === "seller";
  const isClient = user?.role === "client";

  const sellerOrdersQuery = useQuery({
    ...sellerOrdersQueryOptions,
    enabled: isSeller,
  });

  const clientOrdersQuery = useQuery({
    ...clientOrdersQueryOptions,
    enabled: isClient,
  });

  const sellerOrders = sellerOrdersQuery.data ?? [];
  const clientOrders = clientOrdersQuery.data ?? [];

  const fetchError =
    (sellerOrdersQuery.error as Error | undefined) ??
    (clientOrdersQuery.error as Error | undefined) ??
    null;
  const error = fetchError?.message ?? null;
  const loadingOrders = sellerOrdersQuery.isLoading || clientOrdersQuery.isLoading;

  const extractErrorMessage = (e: unknown) =>
    e instanceof Error ? e.message : "Une erreur est survenue";

  const refetchOrders = () =>
    Promise.all([
      isSeller ? sellerOrdersQuery.refetch() : Promise.resolve({}),
      isClient ? clientOrdersQuery.refetch() : Promise.resolve({}),
    ]);

  useEffect(() => {
    if (isSeller) setActiveTab("seller");
    if (isClient && !isSeller) setActiveTab("client");
  }, [isSeller, isClient]);

  const resolveListingErrorMessage = (message: string) => {
    const lower = message.toLowerCase();
    if (
      lower.includes("supprimée définitivement") ||
      lower.includes("introuvable") ||
      lower.includes("supprimée")
    ) {
      return "Annonce supprimée";
    }
    return "Impossible de charger l’annonce";
  };

  const listingIds = useMemo(
    () =>
      Array.from(
        new Set(
          [...sellerOrders, ...clientOrders]
            .map((o) => o.listingId)
            .filter((id): id is number => Boolean(id))
        )
      ),
    [clientOrders, sellerOrders]
  );

  const listingQueries = useQueries({
    queries: listingIds.map((id) => ({
      ...listingDetailQueryOptions(id),
      queryKey: queryKeys.listing(id),
    })),
  });

  const listingLoadingStates = useMemo(() => {
    const map: Record<number, boolean> = {};
    listingQueries.forEach((query, index) => {
      const listingId = listingIds[index];
      if (!listingId) return;
      map[listingId] = query.isFetching;
    });
    return map;
  }, [listingQueries, listingIds]);

  const listingsMap = useMemo(() => {
    const map: Record<number, Listing | null> = {};
    listingQueries.forEach((query, index) => {
      const listingId = listingIds[index];
      if (!listingId) return;
      if (query.data) {
        map[listingId] = query.data as Listing;
      } else if (query.error) {
        map[listingId] = null;
      }
    });
    return map;
  }, [listingQueries, listingIds]);

  const listingErrors = useMemo(() => {
    const errors: Record<number, string> = {};
    listingQueries.forEach((query, index) => {
      const listingId = listingIds[index];
      if (!listingId) return;
      if (query.error) {
        errors[listingId] = resolveListingErrorMessage(
          extractErrorMessage(query.error)
        );
      }
    });
    return errors;
  }, [extractErrorMessage, listingQueries, listingIds]);

  // ✅ STATUS LABEL
  const statusLabel = (status: string) => {
    switch (status) {
      case "confirmed": return "Confirmée";
      case "shipped": return "Expédiée";
      case "delivred": return "Livrée";
      case "ready_for_pickup": return "À retirer";
      case "picked_up": return "Retirée";
      case "received": return "Reçue";
      case "reception_refused": return "Réception refusée";
      case "completed": return "Terminée";
      case "cancelled": return "Annulée";
      default: return "En attente";
    }
  };

  // ✅ STATUS COLOR
  const statusColor = (status: string) => {
    switch (status) {
      case "confirmed": return "bg-blue-100 text-blue-700";
      case "shipped": return "bg-purple-100 text-purple-700";
      case "delivred": return "bg-indigo-100 text-indigo-700";
      case "ready_for_pickup": return "bg-orange-100 text-orange-700";
      case "picked_up": return "bg-teal-100 text-teal-700";
      case "received": return "bg-green-100 text-green-700";
      case "reception_refused": return "bg-red-100 text-red-700";
      case "completed": return "bg-emerald-100 text-emerald-700";
      case "cancelled": return "bg-red-100 text-red-700";
      default: return "bg-orange-100 text-orange-700";
    }
  };

  // ✅ FILTER
  const applySellerFilters = useCallback(
    (orders: Order[]) => {
      const referenceQuery = sellerReferenceFilter.trim().toLowerCase();
      const clientQuery = sellerClientFilter.trim().toLowerCase();

      return orders.filter((o) => {
        const matchesStatus = !sellerStatusFilter || o.status === sellerStatusFilter;
        const matchesReference =
          !referenceQuery ||
          (o.listingReferenceCode ?? "")
            .toString()
            .toLowerCase()
            .includes(referenceQuery);
        const matchesClient =
          !clientQuery || (o.clientName ?? "").toLowerCase().includes(clientQuery);
        const matchesMode = !sellerModeFilter || o.receptionMode === sellerModeFilter;

        return matchesStatus && matchesReference && matchesClient && matchesMode;
      });
    },
    [sellerStatusFilter, sellerClientFilter, sellerModeFilter, sellerReferenceFilter]
  );

  const applyClientFilter = (orders: Order[], status: string | null) => {
    if (!status) return orders;
    return orders.filter((o) => o.status === status);
  };

  const sellerFiltered = useMemo(
    () => applySellerFilters(sellerOrders),
    [sellerOrders, applySellerFilters]
  );
  const clientFiltered = useMemo(
    () => applyClientFilter(clientOrders, clientStatusFilter),
    [clientOrders, clientStatusFilter]
  );

  const sellerTotalPages = Math.max(1, Math.ceil(sellerFiltered.length / PAGE_SIZE));
  const clientTotalPages = Math.max(1, Math.ceil(clientFiltered.length / PAGE_SIZE));

  const paginateOrders = (orders: Order[], page: number) => {
    const start = (page - 1) * PAGE_SIZE;
    return orders.slice(start, start + PAGE_SIZE);
  };

  const sellerPaginated = useMemo(
    () => paginateOrders(sellerFiltered, sellerPage),
    [sellerFiltered, sellerPage]
  );
  const clientPaginated = useMemo(
    () => paginateOrders(clientFiltered, clientPage),
    [clientFiltered, clientPage]
  );

  useEffect(() => {
    setSellerPage(1);
  }, [sellerStatusFilter, sellerReferenceFilter, sellerClientFilter, sellerModeFilter, sellerOrders]);

  useEffect(() => {
    setClientPage(1);
  }, [clientStatusFilter, clientOrders]);

  useEffect(() => {
    if (sellerPage > sellerTotalPages) {
      setSellerPage(sellerTotalPages);
    }
  }, [sellerPage, sellerTotalPages]);

  useEffect(() => {
    if (clientPage > clientTotalPages) {
      setClientPage(clientTotalPages);
    }
  }, [clientPage, clientTotalPages]);

  const displayedOrders = activeTab === "seller" ? sellerPaginated : clientPaginated;
  const totalPages = activeTab === "seller" ? sellerTotalPages : clientTotalPages;
  const currentPage = activeTab === "seller" ? sellerPage : clientPage;
  const totalOrders = activeTab === "seller" ? sellerFiltered.length : clientFiltered.length;

  const rangeStart = totalOrders === 0 ? 0 : (currentPage - 1) * PAGE_SIZE + 1;
  const rangeEnd = Math.min(rangeStart + PAGE_SIZE - 1, totalOrders);

  const goToPage = (page: number) => {
    const clampedPage = Math.min(Math.max(page, 1), totalPages);

    if (activeTab === "seller") {
      setSellerPage(clampedPage);
    } else {
      setClientPage(clampedPage);
    }
  };

  const pageNumbers = useMemo(() => {
    const maxButtons = 5;
    if (totalPages <= 1) return [] as number[];

    let start = Math.max(1, currentPage - Math.floor(maxButtons / 2));
    const end = Math.min(totalPages, start + maxButtons - 1);

    if (end - start < maxButtons - 1) {
      start = Math.max(1, end - maxButtons + 1);
    }

    return Array.from({ length: end - start + 1 }, (_, i) => start + i);
  }, [currentPage, totalPages]);

  return (
    <Protected>
      <main className="bg-gray-50 min-h-screen">
        <AppHeader />

        <div className="max-w-5xl mx-auto px-4 py-8">
          <h1 className="text-2xl font-semibold mb-6">Mes commandes</h1>

          {error && <p className="text-red-600">{error}</p>}

          <TabMenu
            className="mb-6"
            activeKey={activeTab}
            onChange={setActiveTab}
            tabs={[
              { key: "seller", label: "Ventes", hidden: !isSeller },
              { key: "client", label: "Achats (client)", hidden: !isClient },
            ]}
          />

          {/* ✅ FILTER */}
          {activeTab === "seller" ? (
            <div className="mb-4 grid gap-3 md:grid-cols-2 lg:grid-cols-4 ">
              <select
                className="border rounded-lg px-3 py-2 w-full"
                value={sellerStatusFilter ?? ""}
                onChange={(e) => setSellerStatusFilter(e.target.value || null)}
              >
                <option value="">Tous les statuts</option>
                {[...new Set(sellerOrders.map((o) => o.status))].map((status) => (
                  <option key={status} value={status}>
                    {statusLabel(status)}
                  </option>
                ))}
              </select>

              <input
                type="text"
                className="border rounded-lg px-3 py-2 w-full"
                placeholder="Référence annonce"
                value={sellerReferenceFilter}
                onChange={(e) => setSellerReferenceFilter(e.target.value)}
              />

              <input
                type="text"
                className="border rounded-lg px-3 py-2 w-full"
                placeholder="Nom du client"
                value={sellerClientFilter}
                onChange={(e) => setSellerClientFilter(e.target.value)}
              />

              <select
                className="border rounded-lg px-3 py-2 w-full"
                value={sellerModeFilter}
                onChange={(e) => setSellerModeFilter(e.target.value)}
              >
                <option value="">Tous les modes</option>
                <option value="livraison">Livraison</option>
                <option value="retrait">Retrait sur place</option>
              </select>
            </div>
          ) : (
            <div className="mb-4">
              <select
                className="border rounded-lg px-3 py-2 w-full"
                value={clientStatusFilter ?? ""}
                onChange={(e) => setClientStatusFilter(e.target.value || null)}
              >
                <option value="">Tous les statuts</option>
                {[...new Set(clientOrders.map((o) => o.status))].map((status) => (
                  <option key={status} value={status}>
                    {statusLabel(status)}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* ✅ LIST */}
          {totalOrders === 0 && (
            <div className="bg-white border border-dashed border-gray-300 rounded-lg p-6 text-center text-gray-600">
              Aucune commande à afficher pour le moment.
            </div>
          )}

          {displayedOrders.map((order) => {
            const listing = listingsMap[order.listingId];
            const listingError = listingErrors[order.listingId];
            const isListingLoading = listingLoadingStates[order.listingId] ?? false;
            const sellerUserId =
              listing?.userId ?? listing?.sellerId ?? order.sellerId ?? null;
            const sellerName = listing?.sellerName ?? order.sellerName ?? null;

            return (
              <div
                key={order.id}
                className="bg-gray-100 rounded-xl p-4 mb-4 shadow-md hover:shadow cursor-pointer"
                onClick={() => router.push(`/orders/${order.id}`)}
              >
<div className="flex gap-4 items-start justify-between">
                    <div className="flex-1 min-w-0">
					
                      <div className="flex items-center gap-2 flex-wrap">
  <p className="font-semibold">
    {order.listingTitle}
  </p>

  <span
    className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${statusColor(order.status)}`}
  >
    {statusLabel(order.status)}
  </span>
</div>
{activeTab === "seller" && (
  <div
    className="text-sm text-gray-700 mt-1 flex items-center gap-1 flex-wrap"
    onClick={(e) => e.stopPropagation()}
  >
    {order.clientId ? (
      <>
        <span className="text-sm text-gray-600">Client :</span>
        <UserRatingLink
          userId={order.clientId}
          fallbackName={order.clientName}
          className="inline-flex items-center gap-1 hover:underline"
        />
      </>
    ) : (
      <span className="text-gray-400 italic">
        Client introuvable
      </span>
    )}
  </div>
)}

					  
{activeTab === "client" && (
  <div
    className="text-sm text-gray-700 mt-1 flex items-center gap-1 flex-wrap"
    onClick={(e) => e.stopPropagation()}
  >
    {sellerUserId ? (
      <>
	  
        <span className="text-sm text-gray-600">Vendeur :</span>
        <UserRatingLink
          userId={sellerUserId}
          fallbackName={sellerName}
          className="inline-flex items-center gap-1 hover:underline"
        />
      </>
    ) : (
      <span className="text-gray-400 italic">
        Vendeur introuvable
      </span>
    )}
  </div>
)}


                      <p className="text-sm text-gray-600">
                       Mode :{" "}
                        {order.receptionMode === "livraison"
                          ? "Livraison"
                          : "Retrait"}{" "}
                        
                      </p>
					                        <p className="text-sm text-gray-600">
                        Quantité : {order.quantity}
                      </p>

                      {order.shippingAddress && (
                        <p className="text-sm text-gray-600">
                          Adresse : {order.shippingAddress}
                        </p>
                      )}

                      {order.phone && (
                        <p className="text-sm text-gray-600">
                          Téléphone : {order.phone}
                        </p>
						
                      )}
					                      
                        <p className="text-sm text-gray-600">
                          Totale : {Number(order.totalAmount || 0).toFixed(2)} TND
                        </p>
						
                      

                      {/* ✅ CLIENT ACTIONS */}
                      {activeTab === "client" && order.status === "pending" && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            ordersClient.cancelOrder(order.id).then(() => void refetchOrders());
                          }}
                          className="mt-2 border border-red-500 text-red-600 px-3 py-1 rounded-lg"
                        >
                          Annuler la commande
                        </button>
                      )}

                      {/* ✅ SELLER ACTIONS */}
                      {activeTab === "seller" && order.status === "pending" && (
                        <div className="flex flex-wrap gap-2 mt-2">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              ordersClient
                                .updateSellerOrderStatus(order.id, "confirmed")
                                .then(() => void refetchOrders());
                            }}
                            className="bg-blue-600 text-white px-3 py-1 rounded-lg"
                          >
                            Confirmer la commande
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              ordersClient
                                .updateSellerOrderStatus(order.id, "cancelled")
                                .then(() => void refetchOrders());
                            }}
                            className="border border-red-500 text-red-600 px-3 py-1 rounded-lg"
                          >
                            Annuler la commande
                          </button>
                        </div>
                      )}

                      {activeTab === "seller" &&
                        [
                          "pending",
                          "confirmed",
                          "shipped",
                          "ready_for_pickup",
                        ].includes(order.status) && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              ordersClient
                                .updateSellerOrderStatus(order.id, "cancelled")
                                .then(() => void refetchOrders());
                            }}
                            className="mt-2 border border-red-500 text-red-600 px-3 py-1 rounded-lg"
                          >
                            Annuler la commande
                          </button>
                        )}
                    </div>

<div className="w-[340px] flex flex-col gap-3 shrink-0 items-end">
                      <div className="flex flex-col gap-3">
                        <div onClick={(e) => e.stopPropagation()}>
                          {listing && !listing.isDeleted ? (
<div className="w-[100px] shrink-0">
  <ListingCard listing={listing} compact />
</div>
                          ) : (
                            <div className="bg-white border border-dashed border-gray-300 rounded-lg p-3 text-sm text-gray-600">
                              {listingError ??
                                (isListingLoading
                                  ? "Chargement de l’annonce…"
                                  : "Annonce supprimée")}
                            </div>
                          )}
                        </div>

                        

                        
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}

          {totalOrders > 0 && (
            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-gray-600">
                Affichage {rangeStart}-{rangeEnd} sur {totalOrders} commandes
              </p>

              {totalPages > 1 && (
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => goToPage(currentPage - 1)}
                    disabled={currentPage === 1}
                    className="px-3 py-2 rounded-lg border border-neutral-300 bg-white text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Précédent
                  </button>

                  {pageNumbers[0] > 1 && (
                    <>
                      <button
                        onClick={() => goToPage(1)}
                        className="px-3 py-2 rounded-lg border border-neutral-300 bg-white text-sm"
                      >
                        1
                      </button>
                      {pageNumbers[0] > 2 && (
                        <span className="px-1 text-gray-500">…</span>
                      )}
                    </>
                  )}

                  {pageNumbers.map((page) => (
                    <button
                      key={page}
                      onClick={() => goToPage(page)}
                      className={`px-3 py-2 rounded-lg text-sm border ${
                        currentPage === page
                          ? "bg-blue-600 border-blue-600 text-white"
                          : "border-neutral-300 bg-white"
                      }`}
                    >
                      {page}
                    </button>
                  ))}

                  {pageNumbers[pageNumbers.length - 1] < totalPages && (
                    <>
                      {pageNumbers[pageNumbers.length - 1] < totalPages - 1 && (
                        <span className="px-1 text-gray-500">…</span>
                      )}
                      <button
                        onClick={() => goToPage(totalPages)}
                        className="px-3 py-2 rounded-lg border border-neutral-300 bg-white text-sm"
                      >
                        {totalPages}
                      </button>
                    </>
                  )}

                  <button
                    onClick={() => goToPage(currentPage + 1)}
                    disabled={currentPage === totalPages}
                    className="px-3 py-2 rounded-lg border border-neutral-300 bg-white text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Suivant
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </main>
    </Protected>
  );
}
