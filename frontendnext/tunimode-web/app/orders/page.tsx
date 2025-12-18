"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import { ApiService } from "@/src/services/api";
import { Order } from "@/src/models/Order";
import { Protected } from "@/src/components/app/Protected";
import AppHeader from "@/src/components/AppHeader";
import { useAuth } from "@/src/context/AuthContext";
import TabMenu from "@/src/components/TabMenu";
import ListingCard from "@/src/components/ListingCard";
import { Listing } from "@/src/models/Listing";
import UserRatingLink from "@/src/components/UserRatingLink";

export default function OrdersPage() {
  const { user } = useAuth();
  const [clientOrders, setClientOrders] = useState<Order[]>([]);
  const [sellerOrders, setSellerOrders] = useState<Order[]>([]);
  const [activeTab, setActiveTab] = useState<"seller" | "client">("seller");
  const [error, setError] = useState<string | null>(null);
  const [listingsMap, setListingsMap] = useState<Record<number, Listing | null>>(
    {}
  );
  const [listingErrors, setListingErrors] = useState<Record<number, string>>({});

  const [sellerStatusFilter, setSellerStatusFilter] = useState<string | null>(null);
  const [sellerReferenceFilter, setSellerReferenceFilter] = useState<string>("");
  const [sellerClientFilter, setSellerClientFilter] = useState<string>("");
  const [sellerModeFilter, setSellerModeFilter] = useState<string>("");
  const [clientStatusFilter, setClientStatusFilter] = useState<string | null>(null);

  const router = useRouter();

  const isSeller = user?.role === "seller";
  const isClient = user?.role === "client";

  const extractErrorMessage = (e: unknown) =>
    e instanceof Error ? e.message : "Une erreur est survenue";

  // ✅ LOAD DATA
  const loadOrders = async () => {
    try {
      const [seller, client] = await Promise.all<[
        Order[] | undefined,
        Order[] | undefined
      ]>([
        isSeller ? ApiService.fetchSellerOrders() : Promise.resolve(undefined),
        isClient ? ApiService.fetchClientOrders() : Promise.resolve(undefined),
      ]);

      setSellerOrders(seller ?? []);
      setClientOrders(client ?? []);
    } catch (e) {
      setError(extractErrorMessage(e));
    }
  };

  useEffect(() => {
    if (isSeller) setActiveTab("seller");
    if (isClient && !isSeller) setActiveTab("client");
    loadOrders();
  // eslint-disable-next-line react-hooks/exhaustive-deps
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

  useEffect(() => {
    const orders = [...sellerOrders, ...clientOrders];
    const uniqueListingIds = Array.from(
      new Set(orders.map((o) => o.listingId).filter((id) => !!id))
    );

    const missing = uniqueListingIds.filter(
      (id) => listingsMap[id] === undefined && listingErrors[id] === undefined
    );

    if (missing.length === 0) return;

    missing.forEach((listingId) => {
      ApiService.fetchListingDetail(listingId)
        .then((listing) => {
          setListingsMap((prev) => ({ ...prev, [listingId]: listing }));
          setListingErrors((prev) => {
            const next = { ...prev };
            delete next[listingId];
            return next;
          });
        })
        .catch((e) => {
          const message =
            e instanceof Error ? e.message : "Impossible de charger l’annonce";
          setListingsMap((prev) => ({ ...prev, [listingId]: null }));
          setListingErrors((prev) => ({
            ...prev,
            [listingId]: message,
          }));
        });
    });
  }, [clientOrders, sellerOrders, listingErrors, listingsMap]);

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
  const applySellerFilters = (orders: Order[]) => {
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
  };

  const applyClientFilter = (orders: Order[], status: string | null) => {
    if (!status) return orders;
    return orders.filter((o) => o.status === status);
  };

  const sellerFiltered = applySellerFilters(sellerOrders);
  const clientFiltered = applyClientFilter(clientOrders, clientStatusFilter);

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
            <div className="mb-4 grid gap-3 md:grid-cols-2 lg:grid-cols-4">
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
          {(activeTab === "seller" ? sellerFiltered : clientFiltered).map(
            (order) => {
              const listing = listingsMap[order.listingId];
              const listingError = listingErrors[order.listingId];
              const sellerUserId =
                listing?.userId ?? listing?.sellerId ?? order.sellerId ?? null;
              const sellerName = listing?.sellerName ?? order.sellerName ?? null;

              return (
                <div
                  key={order.id}
                  className="bg-gray-100 rounded-xl p-4 mb-4 hover:shadow cursor-pointer"
                  onClick={() => router.push(`/orders/${order.id}`)}
                >
                  <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold">{order.listingTitle}</p>

                      <p className="text-sm text-gray-600">
                        Statut : {statusLabel(order.status)} • Mode :{" "}
                        {order.receptionMode === "livraison"
                          ? "Livraison"
                          : "Retrait sur place"}{" "}
                        • Quantité : {order.quantity}
                      </p>

                      {order.shippingAddress && (
                        <p className="text-sm">
                          Adresse : {order.shippingAddress}
                        </p>
                      )}

                      {order.phone && (
                        <p className="text-sm">
                          Téléphone : {order.phone}
                        </p>
                      )}

                      {/* ✅ CLIENT ACTIONS */}
                      {activeTab === "client" && order.status === "pending" && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            ApiService.cancelOrder(order.id).then(loadOrders);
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
                              ApiService.updateSellerOrderStatus(order.id, "confirmed")
                                .then(loadOrders);
                            }}
                            className="bg-blue-600 text-white px-3 py-1 rounded-lg"
                          >
                            Confirmer la commande
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              ApiService.updateSellerOrderStatus(order.id, "cancelled")
                                .then(loadOrders);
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
                              ApiService.updateSellerOrderStatus(
                                order.id,
                                "cancelled"
                              ).then(loadOrders);
                            }}
                            className="mt-2 border border-red-500 text-red-600 px-3 py-1 rounded-lg"
                          >
                            Annuler la commande
                          </button>
                        )}
                    </div>

                    <div className="md:w-[340px] flex flex-col gap-3 shrink-0">
                      <div className="flex items-start justify-between gap-3">
                        <p className="font-semibold text-right">
                          {Number(order.totalAmount || 0).toFixed(2)} TND
                        </p>

                        <span
                          className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${statusColor(
                            order.status
                          )}`}
                        >
                          {statusLabel(order.status)}
                        </span>
                      </div>

                      <div className="flex flex-col gap-3">
                        <div onClick={(e) => e.stopPropagation()}>
                          {listing ? (
<div className="w-[100px] shrink-0">
  <ListingCard listing={listing} compact />
</div>
                          ) : (
                            <div className="bg-white border border-dashed border-gray-300 rounded-lg p-3 text-sm text-gray-600">
                              {listingError
                                ? resolveListingErrorMessage(listingError)
                                : "Chargement de l’annonce..."}
                            </div>
                          )}
                        </div>

                        {activeTab === "seller" &&
                          (order.clientId ? (
                            <div
                              className="bg-white rounded-lg px-3 py-2"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <p className="text-xs uppercase text-gray-500">Client</p>
                              <UserRatingLink
                                userId={order.clientId}
                                fallbackName={order.clientName}
                                className="mt-1"
                              />
                            </div>
                          ) : (
                            <div className="bg-white border border-dashed border-gray-300 rounded-lg p-3 text-sm text-gray-600">
                              Client introuvable
                            </div>
                          ))}

                        {activeTab === "client" &&
                          (sellerUserId ? (
                            <div
                              className="bg-white rounded-lg px-3 py-2"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <p className="text-xs uppercase text-gray-500">Vendeur</p>
                              <UserRatingLink
                                userId={sellerUserId}
                                fallbackName={sellerName}
                                className="mt-1"
                              />
                            </div>
                          ) : (
                            <div className="bg-white border border-dashed border-gray-300 rounded-lg p-3 text-sm text-gray-600">
                              Vendeur introuvable
                            </div>
                          ))}
                      </div>
                    </div>
                  </div>
                </div>
              );
            }
          )}
        </div>
      </main>
    </Protected>
  );
}
