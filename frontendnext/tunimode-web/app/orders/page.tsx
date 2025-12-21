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
import { sanitizeText } from "@/src/utils/sanitize";

export default function OrdersPage() {
  const PAGE_SIZE = 10;
  const { user } = useAuth();
  const router = useRouter();

  const [activeTab, setActiveTab] = useState<"seller" | "client">("seller");

  const [sellerStatusFilter, setSellerStatusFilter] = useState<string | null>(null);
  const [sellerReferenceFilter, setSellerReferenceFilter] = useState("");
  const [sellerClientFilter, setSellerClientFilter] = useState("");
  const [sellerModeFilter, setSellerModeFilter] = useState("");
  const [clientStatusFilter, setClientStatusFilter] = useState<string | null>(null);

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

  /* ---------------- FILTERS ---------------- */

  const applySellerFilters = useCallback(
    (orders: Order[]) =>
      orders.filter((o) => {
        if (sellerStatusFilter && o.status !== sellerStatusFilter) return false;
        if (
          sellerReferenceFilter &&
          !o.listingReferenceCode
            ?.toLowerCase()
            .includes(sellerReferenceFilter.toLowerCase())
        )
          return false;
        if (
          sellerClientFilter &&
          !o.clientName?.toLowerCase().includes(sellerClientFilter.toLowerCase())
        )
          return false;
        if (sellerModeFilter && o.receptionMode !== sellerModeFilter) return false;
        return true;
      }),
    [sellerStatusFilter, sellerReferenceFilter, sellerClientFilter, sellerModeFilter]
  );

  const sellerFiltered = useMemo(
    () => applySellerFilters(sellerOrders),
    [sellerOrders, applySellerFilters]
  );

  const clientFiltered = useMemo(
    () =>
      clientStatusFilter
        ? clientOrders.filter((o) => o.status === clientStatusFilter)
        : clientOrders,
    [clientOrders, clientStatusFilter]
  );

  const sellerTotalPages = useMemo(
    () => Math.max(1, Math.ceil(sellerFiltered.length / PAGE_SIZE)),
    [sellerFiltered]
  );

  const clientTotalPages = useMemo(
    () => Math.max(1, Math.ceil(clientFiltered.length / PAGE_SIZE)),
    [clientFiltered]
  );

  const paginate = (orders: Order[], page: number) =>
    orders.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const safeSellerPage = Math.min(sellerPage, sellerTotalPages);
  const safeClientPage = Math.min(clientPage, clientTotalPages);
  const isSellerTab = activeTab === "seller";
  const activeFilteredOrders = isSellerTab ? sellerFiltered : clientFiltered;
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
      ? paginate(sellerFiltered, safeSellerPage)
      : paginate(clientFiltered, safeClientPage);

  /* ======================= UI ======================= */

  return (
    <Protected>
      <main className="bg-gray-50 min-h-screen">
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

          {displayedOrders.map((order) => {
            const listing = listingsMap[order.listingId];
            const safeListingTitle = sanitizeText(order.listingTitle);
            const safeClientName = sanitizeText(order.clientName);
            const safeSellerName = sanitizeText(order.sellerName);

            return (
              <div
                key={order.id}
                className="bg-gray-100 rounded-xl p-4 mb-4 shadow hover:shadow-md"
              >
                {/* RESPONSIVE LAYOUT */}
                <div className="flex flex-col lg:flex-row gap-4">
                  {/* LISTING (TOP on mobile) */}
                  <div className="order-1 lg:order-2 w-full lg:w-[120px] flex items-start lg:items-center justify-center lg:justify-end">
                    <div onClick={(e) => e.stopPropagation()}>
                      {listing ? (
                        <div className="w-[100px] shrink-0">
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
                    <div
                      className="flex items-center gap-2 flex-wrap cursor-pointer"
                      onClick={() => router.push(`/orders/${order.id}`)}
                    >
                      <p className="font-semibold">{safeListingTitle}</p>
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-semibold ${statusColor(
                          order.status
                        )}`}
                      >
                        {statusLabel(order.status)}
                      </span>
                    </div>

                    {activeTab === "seller" && (
                      <div
                        className="text-sm mt-1 inline-flex items-center gap-1 whitespace-nowrap"
                        onClick={(e) => e.stopPropagation()}
                      >
                        {order.clientId ? (
                          <>
                            <span className="text-gray-600">Client :</span>
                            <UserRatingLink
                              userId={order.clientId}
                              fallbackName={safeClientName}
                              className="inline-flex items-center gap-1 underline"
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
                        className="text-sm mt-1 inline-flex items-center gap-1"
                        onClick={(e) => e.stopPropagation()}
                      >
                        {order.sellerId ? (
                          <>
                            <span className="text-gray-600">Vendeur :</span>
                            <UserRatingLink
                              userId={order.sellerId}
                              fallbackName={safeSellerName}
                              className="inline-flex items-center gap-1 underline"
                            />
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
                    <p className="text-sm text-gray-600">
                      Total : {Number(order.totalAmount || 0).toFixed(2)} TND
                    </p>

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
