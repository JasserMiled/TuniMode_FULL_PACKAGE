"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";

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
import { sanitizeText } from "@/src/utils/sanitize";

export default function OrdersPage() {
  const PAGE_SIZE = 10;
  const { user } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();

  const [activeTab, setActiveTab] = useState<"seller" | "client">("seller");

  const [sellerStatusFilter, setSellerStatusFilter] = useState<string | null>(null);
  const [clientStatusFilter, setClientStatusFilter] = useState<string | null>(null);
  const [sellerReferenceFilter, setSellerReferenceFilter] = useState("");
  const [sellerListingIdFilter, setSellerListingIdFilter] = useState<number | null>(
    null
  );
  const [clientSearchFilter, setClientSearchFilter] = useState("");
  const [clientReferenceFilter, setClientReferenceFilter] = useState("");
  const [sellerModeFilter, setSellerModeFilter] = useState("");
  const [sortOption, setSortOption] = useState<
    "date_desc" | "date_asc" | "status_asc" | "status_desc"
  >("date_desc");

  const [sellerPage, setSellerPage] = useState(1);
  const [clientPage, setClientPage] = useState(1);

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

  const listingIdParam = searchParams.get("listingId");
  const listingRefParam = searchParams.get("listingRef");
  const listingTitleParam = searchParams.get("listingTitle");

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

  useEffect(() => {
    if (listingIdParam || listingRefParam) {
      setActiveTab("seller");
    }
  }, [listingIdParam, listingRefParam]);

  useEffect(() => {
    if (!listingIdParam) {
      setSellerListingIdFilter(null);
      return;
    }
    const parsed = Number(listingIdParam);
    setSellerListingIdFilter(Number.isFinite(parsed) ? parsed : null);
  }, [listingIdParam]);

  useEffect(() => {
    if (listingRefParam && sellerReferenceFilter === "") {
      setSellerReferenceFilter(listingRefParam);
    }
  }, [listingRefParam, sellerReferenceFilter]);

  useEffect(() => {
    setSellerPage(1);
  }, [sellerListingIdFilter, sellerReferenceFilter, sellerStatusFilter, sellerModeFilter]);

  /* ---------------- LISTINGS ---------------- */

  const listingIds = useMemo(
    () =>
      Array.from(
        new Set(
          [...sellerOrders, ...clientOrders]
            .map((o) => o.listingId)
            .filter((id): id is number => Boolean(id))
        )
      ),
    [sellerOrders, clientOrders]
  );

  const listingQueries = useQueries({
    queries: listingIds.map((id) => ({
      ...listingDetailQueryOptions(id),
      queryKey: queryKeys.listing(id),
    })),
  });

  const listingsMap = useMemo(() => {
    const map: Record<number, Listing | null> = {};
    listingQueries.forEach((q, i) => {
      const id = listingIds[i];
      if (!id) return;
      map[id] = (q.data as Listing) ?? null;
    });
    return map;
  }, [listingQueries, listingIds]);

  /* ---------------- HELPERS ---------------- */

  const statusLabel = (status: string) => {
    switch (status) {
      case "confirmed":
        return "Confirmée";
      case "shipped":
        return "Expédiée";
      case "delivred":
        return "Livrée";
      case "ready_for_pickup":
        return "À retirer";
      case "picked_up":
        return "Retirée";
      case "received":
        return "Reçue";
      case "completed":
        return "Terminée";
      case "cancelled":
        return "Annulée";
      default:
        return "En attente";
    }
  };

  const formatAmount = (value?: number | null) => Number(value ?? 0).toFixed(2);

  const statusColor = (status: string) => {
    switch (status) {
      case "confirmed":
        return "bg-blue-100 text-blue-700";
      case "shipped":
        return "bg-purple-100 text-purple-700";
      case "delivred":
        return "bg-indigo-100 text-indigo-700";
      case "ready_for_pickup":
        return "bg-orange-100 text-orange-700";
      case "picked_up":
        return "bg-teal-100 text-teal-700";
      case "received":
        return "bg-green-100 text-green-700";
      case "completed":
        return "bg-emerald-100 text-emerald-700";
      case "cancelled":
        return "bg-red-100 text-red-700";
      default:
        return "bg-orange-100 text-orange-700";
    }
  };

  const sellerStatuses = useMemo(
    () => Array.from(new Set(sellerOrders.map((o) => o.status))),
    [sellerOrders]
  );
  const clientStatuses = useMemo(
    () => Array.from(new Set(clientOrders.map((o) => o.status))),
    [clientOrders]
  );

  const sortOrders = useCallback(
    (orders: Order[]) => {
      const sorted = [...orders];
      sorted.sort((a, b) => {
        switch (sortOption) {
          case "date_asc":
            return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
          case "status_asc":
            return a.status.localeCompare(b.status);
          case "status_desc":
            return b.status.localeCompare(a.status);
          case "date_desc":
          default:
            return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        }
      });
      return sorted;
    },
    [sortOption]
  );

  /* ---------------- FILTERS ---------------- */

  const matchesSearchTerm = (
    term: string,
    values: Array<string | null | undefined>
  ) => {
    if (!term.trim()) return true;
    const lowered = term.toLowerCase();
    return values.some((value) => value?.toLowerCase().includes(lowered));
  };

  const applySellerFilters = useCallback(
    (orders: Order[]) =>
      orders.filter((o) => {
        if (sellerListingIdFilter && o.listingId !== sellerListingIdFilter) {
          return false;
        }
        if (sellerStatusFilter && o.status !== sellerStatusFilter) return false;
        if (
          !matchesSearchTerm(sellerReferenceFilter, [
            o.listingReferenceCode,
            o.orderReference,
          ])
        )
          return false;
        if (sellerModeFilter && o.receptionMode !== sellerModeFilter) return false;
        return true;
      }),
    [
      sellerListingIdFilter,
      sellerStatusFilter,
      sellerReferenceFilter,
      sellerModeFilter,
      matchesSearchTerm,
    ]
  );

  const sellerFiltered = useMemo(
    () => applySellerFilters(sellerOrders),
    [sellerOrders, applySellerFilters]
  );

  const sellerSorted = useMemo(
    () => sortOrders(sellerFiltered),
    [sellerFiltered, sortOrders]
  );

  const clientFiltered = useMemo(
    () =>
      clientOrders.filter(
        (o) =>
          (!clientStatusFilter || o.status === clientStatusFilter) &&
          matchesSearchTerm(clientReferenceFilter, [
            o.listingReferenceCode,
            o.orderReference,
          ]) &&
          matchesSearchTerm(clientSearchFilter, [
            o.sellerName,
            o.listingTitle,
            o.clientName,
          ])
      ),
    [
      clientOrders,
      clientReferenceFilter,
      clientSearchFilter,
      clientStatusFilter,
      matchesSearchTerm,
    ]
  );

  const clientSorted = useMemo(
    () => sortOrders(clientFiltered),
    [clientFiltered, sortOrders]
  );

  const sellerTotalPages = useMemo(
    () => Math.max(1, Math.ceil(sellerSorted.length / PAGE_SIZE)),
    [sellerSorted]
  );

  const clientTotalPages = useMemo(
    () => Math.max(1, Math.ceil(clientSorted.length / PAGE_SIZE)),
    [clientSorted]
  );

  const paginate = (orders: Order[], page: number) =>
    orders.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const safeSellerPage = Math.min(sellerPage, sellerTotalPages);
  const safeClientPage = Math.min(clientPage, clientTotalPages);
  const isSellerTab = activeTab === "seller";
  const activeFilteredOrders = isSellerTab ? sellerSorted : clientSorted;
  const totalPages = isSellerTab ? sellerTotalPages : clientTotalPages;
  const currentPage = isSellerTab ? safeSellerPage : safeClientPage;

  const pageNumbers = useMemo(
    () => Array.from({ length: totalPages }, (_, i) => i + 1),
    [totalPages]
  );

  const handlePageChange = (page: number) => {
    if (page < 1 || page > totalPages) return;
    if (isSellerTab) setSellerPage(page);
    else setClientPage(page);
  };

  const displayedOrders =
    activeTab === "seller"
      ? paginate(sellerSorted, safeSellerPage)
      : paginate(clientSorted, safeClientPage);

  const clearListingFilter = useCallback(() => {
    setSellerListingIdFilter(null);
    if (listingRefParam && sellerReferenceFilter === listingRefParam) {
      setSellerReferenceFilter("");
    }
    const params = new URLSearchParams(searchParams.toString());
    params.delete("listingId");
    params.delete("listingRef");
    params.delete("listingTitle");
    const nextQuery = params.toString();
    router.replace(nextQuery ? `/orders?${nextQuery}` : "/orders");
  }, [listingRefParam, router, searchParams, sellerReferenceFilter]);

  /* ======================= UI ======================= */

  return (
    <Protected>
    <main className="bg-background text-foreground min-h-screen">
        <AppHeader />

        <div className="max-w-5xl mx-auto px-4 py-8">
          <h1 className="text-2xl font-semibold mb-6">Mes commandes</h1>

          <TabMenu
            className="mb-6"
            activeKey={activeTab}
            onChange={setActiveTab}
            tabs={[
              { key: "seller", label: "Ventes", hidden: !isSeller },
              { key: "client", label: "Achats", hidden: !isClient },
            ]}
          />

          {isSellerTab ? (
            <div className="bg-white rounded-xl shadow p-4 mb-6">
              {sellerListingIdFilter && (
                <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-blue-100 bg-blue-50 px-4 py-2 text-sm text-blue-700">
                  <span>
                    Filtre actif :{" "}
                    {listingTitleParam ??
                      listingRefParam ??
                      `Annonce #${sellerListingIdFilter}`}
                  </span>
                  <button
                    type="button"
                    onClick={clearListingFilter}
                    className="rounded-md border border-blue-200 bg-white px-3 py-1 text-xs font-semibold text-blue-700 hover:bg-blue-100"
                  >
                    Retirer le filtre
                  </button>
                </div>
              )}

              <div className="grid gap-4 md:grid-cols-3">
                <div className="flex flex-col gap-2">
                  <label className="text-sm font-medium text-gray-700">Statut</label>
                  <select
                    value={sellerStatusFilter ?? ""}
                    onChange={(e) =>
                      setSellerStatusFilter(e.target.value || null)
                    }
                    className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">Tous les statuts</option>
                    {sellerStatuses.map((status) => (
                      <option key={status} value={status}>
                        {statusLabel(status)}
                      </option>
                    ))}
                    </select>
                  </div>

                <div className="flex flex-col gap-2">
                  <label className="text-sm font-medium text-gray-700">
                    Référence commande ou annonce
                  </label>
                  <input
                    type="text"
                    value={sellerReferenceFilter}
                    onChange={(e) => setSellerReferenceFilter(e.target.value)}
                    placeholder="REF-123, annonce..."
                    className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div className="flex flex-col gap-2">
                  <label className="text-sm font-medium text-gray-700">Trier par</label>
                  <select
                    value={sortOption}
                    onChange={(e) =>
                      setSortOption(e.target.value as typeof sortOption)
                    }
                    className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="date_desc">Date (plus récentes)</option>
                    <option value="date_asc">Date (plus anciennes)</option>
                    <option value="status_asc">Statut (A-Z)</option>
                    <option value="status_desc">Statut (Z-A)</option>
                  </select>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-xl shadow p-4 mb-6">
              <div className="grid gap-4 md:grid-cols-3">
                <div className="flex flex-col gap-2">
                  <label className="text-sm font-medium text-gray-700">Statut</label>
                  <select
                    value={clientStatusFilter ?? ""}
                    onChange={(e) =>
                      setClientStatusFilter(e.target.value || null)
                    }
                    className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">Tous les statuts</option>
                    {clientStatuses.map((status) => (
                      <option key={status} value={status}>
                        {statusLabel(status)}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex flex-col gap-2">
                  <label className="text-sm font-medium text-gray-700">
                    Référence commande ou annonce
                  </label>
                  <input
                    type="text"
                    value={clientReferenceFilter}
                    onChange={(e) => setClientReferenceFilter(e.target.value)}
                    placeholder="REF-123, annonce..."
                    className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div className="flex flex-col gap-2">
                  <label className="text-sm font-medium text-gray-700">
                    Client ou vendeur
                  </label>
                  <input
                    type="text"
                    value={clientSearchFilter}
                    onChange={(e) => setClientSearchFilter(e.target.value)}
                    placeholder="Nom, pseudo..."
                    className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div className="flex flex-col gap-2">
                  <label className="text-sm font-medium text-gray-700">Trier par</label>
                  <select
                    value={sortOption}
                    onChange={(e) =>
                      setSortOption(e.target.value as typeof sortOption)
                    }
                    className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="date_desc">Date (plus récentes)</option>
                    <option value="date_asc">Date (plus anciennes)</option>
                    <option value="status_asc">Statut (A-Z)</option>
                    <option value="status_desc">Statut (Z-A)</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {displayedOrders.map((order) => {
            const listing = listingsMap[order.listingId];
            const safeListingTitle = sanitizeText(order.listingTitle);
            const safeClientName = sanitizeText(order.clientName);
            const safeSellerName = sanitizeText(order.sellerName);
            const isOfferOrder = order.orderType === "OFFER_ORDER";
            const referenceTotal = order.defaultTotalAmount ?? order.totalAmount;
            const proposedTotal = order.proposedTotalAmount ?? order.totalAmount;

            return (
              <div
                key={order.id}
                  onClick={() => router.push(`/orders/${order.id}`)}
  className="bg-gray-100 rounded-xl p-4 mb-4 shadow hover:shadow-md cursor-pointer"
              >
                {/* RESPONSIVE LAYOUT */}
                <div className="flex flex-col lg:flex-row gap-4">
                  {/* LISTING (TOP on mobile) */}
                  <div className="order-1 lg:order-2 w-full lg:w-[120px] flex items-start lg:items-center justify-center lg:justify-end">
                    <div onClick={(e) => e.stopPropagation()}>
                      {listing ? (
<div
  className="w-[100px] shrink-0"
  onClick={(e) => e.stopPropagation()}
>
  <ListingCard listing={listing} compact />
</div>
                      ) : (
                        <div className="text-sm text-gray-500 italic">
                          Annonce supprimée
                        </div>
                      )}
                    </div>
                  </div>

                  {/* INFOS + BUTTONS */}
                  <div className="order-2 lg:order-1 flex-1 min-w-0 flex flex-col justify-center">
                    {/* Header only clickable (avoid mobile tap hijack) */}
<div className="flex items-center gap-2 flex-wrap">
                      <p className="font-semibold">{safeListingTitle}</p>
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-semibold ${statusColor(
                          order.status
                        )}`}
                      >
                        {statusLabel(order.status)}
                      </span>
                      {isOfferOrder && (
                        <span className="px-3 py-1 rounded-full text-xs font-semibold bg-amber-100 text-amber-700">
                          Offre
                        </span>
                      )}
                    </div>

                    {activeTab === "seller" && (
                      <div
                        className="text-sm mt-1 inline-flex items-center gap-1 whitespace-nowrap"
                        onClick={(e) => e.stopPropagation()}
                      >
                        {order.clientId ? (
                          <>
						  <div
  className="text-sm mt-1 inline-flex items-center gap-1"
  onClick={(e) => e.stopPropagation()}
>
                            <span className="text-gray-600">Client :</span>
                            <UserRatingLink
                              userId={order.clientId}
                              fallbackName={safeClientName}
                              className="inline-flex items-center gap-1 underline"
                            />
							</div>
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
                        className="text-sm mt-1 inline-flex items-center gap-1"
                        onClick={(e) => e.stopPropagation()}
                      >
                        {order.sellerId ? (
                          <>
						  <div
  className="text-sm mt-1 inline-flex items-center gap-1"
  onClick={(e) => e.stopPropagation()}
>
                            <span className="text-gray-600">Vendeur :</span>
                            <UserRatingLink
                              userId={order.sellerId}
                              fallbackName={safeSellerName}
                              className="inline-flex items-center gap-1 underline"
                            />
							</div>
                          </>
                        ) : (
                          <span className="text-gray-400 italic">
                            Vendeur introuvable
                          </span>
                        )}
                      </div>
                    )}

                    <p className="text-sm text-gray-600 mt-1">
                      Mode :{" "}
                      {order.receptionMode === "livraison" ? "Livraison" : "Retrait"}
                    </p>
                    <p className="text-sm text-gray-600">
                      Quantité : {order.quantity}
                    </p>
                    {isOfferOrder ? (
                      <>
                        <p className="text-sm text-gray-600">
                          Total par défaut : {formatAmount(referenceTotal)} TND
                        </p>
                        <p className="text-sm text-gray-800 font-semibold">
                          Prix proposé : {formatAmount(proposedTotal)} TND
                        </p>
                      </>
                    ) : (
                      <p className="text-sm text-gray-600">
                        Total : {formatAmount(order.totalAmount)} TND
                      </p>
                    )}

                    {/* CLIENT ACTION */}
                    {activeTab === "client" && order.status === "pending" && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          ordersClient
                            .cancelOrder(order.id)
                            .then(() => void refetchOrders());
                        }}
                        className="mt-3 border border-red-500 text-red-600 px-4 py-2 rounded-lg mx-auto block"
                      >
                        Annuler la commande
                      </button>
                    )}

                    {/* SELLER ACTIONS */}
                    {activeTab === "seller" && order.status === "pending" && (
                      <div className="flex flex-wrap gap-2 mt-3">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            ordersClient
                              .updateSellerOrderStatus(order.id, "confirmed")
                              .then(() => void refetchOrders());
                          }}
                          className="bg-blue-600 text-white px-3 py-1 rounded-lg"
                        >
                          Confirmer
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
                          Annuler
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}

          {activeFilteredOrders.length > PAGE_SIZE && (
            <div className="flex items-center justify-center gap-2 mt-6">
              <button
                onClick={() => handlePageChange(currentPage - 1)}
                disabled={currentPage === 1}
                className={`px-4 py-2 rounded-lg border text-sm font-medium transition-colors ${
                  currentPage === 1
                    ? "text-gray-400 bg-gray-100 border-gray-200 cursor-not-allowed"
                    : "bg-white text-gray-700 border-gray-200 hover:bg-blue-50"
                }`}
              >
                Précédent
              </button>

              {pageNumbers.map((page) => (
                <button
                  key={page}
                  onClick={() => handlePageChange(page)}
                  className={`w-10 h-10 rounded-lg border text-sm font-semibold transition-colors ${
                    page === currentPage
                      ? "bg-blue-600 border-blue-600 text-white shadow"
                      : "bg-white text-gray-700 border-gray-200 hover:bg-blue-50"
                  }`}
                >
                  {page}
                </button>
              ))}

              <button
                onClick={() => handlePageChange(currentPage + 1)}
                disabled={currentPage === totalPages}
                className={`px-4 py-2 rounded-lg border text-sm font-medium transition-colors ${
                  currentPage === totalPages
                    ? "text-gray-400 bg-gray-100 border-gray-200 cursor-not-allowed"
                    : "bg-white text-gray-700 border-gray-200 hover:bg-blue-50"
                }`}
              >
                Suivant
              </button>
            </div>
          )}
        </div>
      </main>
    </Protected>
  );
}
