"use client";

import { useEffect, useMemo, useState } from "react";

import AppHeader from "@/src/components/AppHeader";
import TabMenu from "@/src/components/TabMenu";
import { Protected } from "@/src/components/app/Protected";
import { useAuth } from "@/src/context/AuthContext";
import ClientCard from "@/src/components/ClientCard";
import ListingCard from "@/src/components/ListingCard";
import { ListingStats, SellerClientStat } from "@/src/models/SellerStats";
import { ordersClient } from "@/src/services/ordersClient";

type TabKey = "listings" | "orders" | "clients";
type PeriodKey = "day" | "month" | "year";
type SortKey = "date" | "orders" | "status";

const STATUS_LABELS: Record<string, string> = {
  pending: "En attente",
  confirmed: "Confirmée",
  shipped: "Expédiée",
  delivred: "Livrée",
  delivered: "Livrée",
  ready_for_pickup: "Prête",
  picked_up: "Retirée",
  received: "Reçue",
  reception_refused: "Refusée",
  completed: "Terminée",
  cancelled: "Annulée",
};

const STATUS_COLORS: Record<string, string> = {
  pending: "#f59e0b",
  confirmed: "#3b82f6",
  shipped: "#6366f1",
  delivred: "#22c55e",
  delivered: "#22c55e",
  ready_for_pickup: "#0ea5e9",
  picked_up: "#14b8a6",
  received: "#16a34a",
  reception_refused: "#ef4444",
  completed: "#0f766e",
  cancelled: "#dc2626",
};

const formatStatus = (status: string) =>
  STATUS_LABELS[status] ?? status?.replace(/_/g, " ") ?? "—";

const getListingStatusInfo = (listing: ListingStats) => {
  const rawStatus =
    listing.status ??
    listing.listing?.status ??
    (listing.listing?.isDeleted ? "deleted" : "active");
  const isDeleted = rawStatus === "deleted" || listing.listing?.isDeleted;

  return {
    label: isDeleted ? "Supprimée" : "Active",
    classes: isDeleted
      ? "border border-red-200 bg-red-50 text-red-700"
      : "border border-green-200 bg-green-50 text-green-700",
  };
};

const formatDate = (value: string | null | undefined) => {
  if (!value) return "Date inconnue";
  const date = new Date(value);
  return date.toLocaleDateString("fr-FR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const totalFromCounts = (counts?: Record<string, number>) =>
  Object.values(counts ?? {}).reduce((acc, value) => acc + value, 0);

export default function SellerStatsPage() {
  const { user } = useAuth();
  const LISTINGS_PAGE_SIZE = 6;
  const CLIENTS_PAGE_SIZE = 6;
  const [activeTab, setActiveTab] = useState<TabKey>("listings");
  const [period, setPeriod] = useState<PeriodKey>("month");
  const [sortBy, setSortBy] = useState<SortKey>("date");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");
  const [listingsPage, setListingsPage] = useState(1);
  const [clientsPage, setClientsPage] = useState(1);
  const [stats, setStats] = useState<{
    listings: ListingStats[];
    orders: {
      period: PeriodKey;
      buckets: Array<{ label: string; counts: Record<string, number> }>;
    };
    clients: SellerClientStat[];
  } | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isSeller = (user?.role ?? "").toLowerCase() === "seller";

  useEffect(() => {
    if (!isSeller) return;
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await ordersClient.fetchSellerStats(period);
        setStats(data);
      } catch (error) {
        setError(
          error instanceof Error
            ? error.message
            : "Impossible de charger vos statistiques"
        );
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [period, isSeller]);

  const sortedListings = useMemo(() => {
    if (!stats) return [];

    const copy = [...stats.listings];
    const direction = sortDir === "asc" ? 1 : -1;

    copy.sort((a, b) => {
      if (sortBy === "orders") {
        return direction * (a.totalOrders - b.totalOrders);
      }
      if (sortBy === "status") {
        return direction * a.status.localeCompare(b.status);
      }

      const dateA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
      const dateB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
      return direction * (dateA - dateB);
    });

    return copy;
  }, [stats, sortBy, sortDir]);

  const ordersBuckets = useMemo(
    () => stats?.orders?.buckets ?? [],
    [stats]
  );

  const listingTotal = sortedListings.length ?? 0;
  const listingTotalPages = Math.max(1, Math.ceil(listingTotal / LISTINGS_PAGE_SIZE));
  const clientTotal = stats?.clients.length ?? 0;
  const clientTotalPages = Math.max(1, Math.ceil(clientTotal / CLIENTS_PAGE_SIZE));

  const totalOrders = useMemo(
    () => ordersBuckets.reduce((acc, bucket) => acc + totalFromCounts(bucket.counts), 0),
    [ordersBuckets]
  );

  const allStatusKeys = useMemo(() => {
    const keys = new Set<string>();
    ordersBuckets.forEach((bucket) => {
      Object.keys(bucket.counts).forEach((key) => keys.add(key));
    });
    return Array.from(keys);
  }, [ordersBuckets]);

  const maxBucketTotal = useMemo(
    () => Math.max(...ordersBuckets.map((bucket) => totalFromCounts(bucket.counts)), 0),
    [ordersBuckets]
  );

  const paginate = <T,>(items: T[], page: number, size: number) => {
    const start = (page - 1) * size;
    return items.slice(start, start + size);
  };

  const listingsPaginated = useMemo(
    () => paginate(sortedListings, listingsPage, LISTINGS_PAGE_SIZE),
    [sortedListings, listingsPage]
  );

  const clientsPaginated = useMemo(
    () => paginate(stats?.clients ?? [], clientsPage, CLIENTS_PAGE_SIZE),
    [stats?.clients, clientsPage]
  );

  useEffect(() => {
    setListingsPage(1);
  }, [stats?.listings]);

  useEffect(() => {
    setClientsPage(1);
  }, [stats?.clients]);

  useEffect(() => {
    if (listingsPage > listingTotalPages) {
      setListingsPage(listingTotalPages);
    }
  }, [listingsPage, listingTotalPages]);

  useEffect(() => {
    if (clientsPage > clientTotalPages) {
      setClientsPage(clientTotalPages);
    }
  }, [clientsPage, clientTotalPages]);

  const pageNumbers = (currentPage: number, totalPages: number) => {
    const maxButtons = 5;
    if (totalPages <= 1) return [] as number[];

    let start = Math.max(1, currentPage - Math.floor(maxButtons / 2));
    const end = Math.min(totalPages, start + maxButtons - 1);

    if (end - start < maxButtons - 1) {
      start = Math.max(1, end - maxButtons + 1);
    }

    return Array.from({ length: end - start + 1 }, (_, i) => start + i);
  };

  const listingPageNumbers = useMemo(
    () => pageNumbers(listingsPage, listingTotalPages),
    [listingsPage, listingTotalPages]
  );

  const clientPageNumbers = useMemo(
    () => pageNumbers(clientsPage, clientTotalPages),
    [clientsPage, clientTotalPages]
  );

  const goToListingPage = (page: number) => {
    const clamped = Math.min(Math.max(page, 1), listingTotalPages);
    setListingsPage(clamped);
  };

  const goToClientPage = (page: number) => {
    const clamped = Math.min(Math.max(page, 1), clientTotalPages);
    setClientsPage(clamped);
  };

  const listingRangeStart =
    listingTotal === 0 ? 0 : (listingsPage - 1) * LISTINGS_PAGE_SIZE + 1;
  const listingRangeEnd = Math.min(
    listingRangeStart + LISTINGS_PAGE_SIZE - 1,
    listingTotal
  );

  const clientRangeStart =
    clientTotal === 0 ? 0 : (clientsPage - 1) * CLIENTS_PAGE_SIZE + 1;
  const clientRangeEnd = Math.min(
    clientRangeStart + CLIENTS_PAGE_SIZE - 1,
    clientTotal
  );

  return (
    <Protected>
      <main className="bg-gray-50 min-h-screen">
        <AppHeader />

        <div className="max-w-6xl mx-auto px-4 py-8 space-y-6">
          <div className="flex flex-col gap-2">
            <p className="text-sm uppercase tracking-wide text-neutral-500">
              Tableau de bord vendeur
            </p>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h1 className="text-2xl font-semibold">Statistiques</h1>
              <div className="text-sm text-neutral-600">
                Visualisez les performances de vos annonces, commandes et clients.
              </div>
            </div>
          </div>

          {!isSeller && (
            <div className="p-6 bg-white rounded-xl shadow-sm border border-neutral-200">
              <p className="font-semibold mb-2">Accès réservé aux vendeurs</p>
              <p className="text-neutral-600">
                Connectez-vous avec un compte vendeur pour consulter vos statistiques.
              </p>
            </div>
          )}

          {isSeller && (
            <>
              <TabMenu
                activeKey={activeTab}
                onChange={(key) => setActiveTab(key as TabKey)}
                tabs={[
                  { key: "listings", label: "Annonces" },
                  { key: "orders", label: "Commandes" },
                  { key: "clients", label: "Clients" },
                ]}
              />

              {error && (
                <div className="p-4 rounded-lg bg-red-50 border border-red-200 text-red-700">
                  {error}
                </div>
              )}

              {loading && (
                <div className="p-4 rounded-lg bg-white border border-neutral-200 shadow-sm">
                  Chargement des statistiques...
                </div>
              )}

              {!loading && stats && activeTab === "listings" && (
                <section className="space-y-4">
                  <div className="flex flex-wrap items-center gap-3 justify-between">
                    <h2 className="text-lg font-semibold">Annonces</h2>
                    <div className="flex items-center gap-2">
                      <label className="text-sm text-neutral-600">Trier par</label>
                      <select
                        value={sortBy}
                        onChange={(e) => setSortBy(e.target.value as SortKey)}
                        className="text-sm border rounded-md px-2 py-1 bg-white"
                      >
                        <option value="date">Date de publication</option>
                        <option value="status">Statut</option>
                        <option value="orders">Nombre de commandes</option>
                      </select>
                      <button
                        onClick={() => setSortDir(sortDir === "asc" ? "desc" : "asc")}
                        className="text-sm px-2 py-1 border rounded-md bg-white"
                      >
                        {sortDir === "asc" ? "↑" : "↓"}
                      </button>
                    </div>
                  </div>

                  {sortedListings.length === 0 ? (
                    <div className="p-6 bg-white rounded-xl border border-dashed border-neutral-200 text-neutral-600">
                      Vous n&apos;avez pas encore d&apos;annonce à analyser.
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {listingsPaginated.map((listing) => {
                        const statusInfo = getListingStatusInfo(listing);

                        return (
                          <article
                            key={listing.id}
                            className="bg-white rounded-xl border border-neutral-200 shadow-sm p-4"
                          >
                            <div className="grid grid-cols-1 md:grid-cols-[1.4fr_1fr] gap-4 items-stretch">
                              <div className="space-y-3">
                                <div className="flex items-start justify-between gap-3">
                                  <h3 className="font-semibold text-lg">{listing.title}</h3>
                                  <span
                                    className={`px-2 py-1 rounded-full text-xs font-medium whitespace-nowrap ${statusInfo.classes}`}
                                  >
                                    {statusInfo.label}
                                  </span>
                                </div>
                                <p className="text-sm text-neutral-500">
                                  Publiée le {formatDate(listing.createdAt)}
                                </p>

                                <div className="flex items-center gap-4 text-sm">
                                  <div className="flex flex-col">
                                    <span className="text-neutral-500">Commandes</span>
                                    <span className="text-lg font-semibold">
                                      {listing.totalOrders}
                                    </span>
                                  </div>
                                  <div className="flex-1">
                                    <div className="text-neutral-500 text-sm mb-1">
                                      Répartition par statut
                                    </div>
                                    <div className="flex flex-wrap gap-2">
                                      {Object.entries(listing.ordersByStatus).length === 0 && (
                                        <span className="text-neutral-500 text-sm">
                                          Aucune commande pour l&apos;instant.
                                        </span>
                                      )}
                                      {Object.entries(listing.ordersByStatus)
                                        .sort(([, a], [, b]) => b - a)
                                        .map(([status, count]) => (
                                          <span
                                            key={status}
                                            className="px-2 py-1 text-xs rounded-full border"
                                            style={{
                                              backgroundColor: `${STATUS_COLORS[status] ?? "#e5e7eb"}1a`,
                                              borderColor: STATUS_COLORS[status] ?? "#e5e7eb",
                                              color: STATUS_COLORS[status] ?? "#374151",
                                            }}
                                          >
                                            {formatStatus(status)} · {count}
                                          </span>
                                        ))}
                                    </div>
                                  </div>
                                </div>
                              </div>

                              <div className="flex justify-end">
                                <div className="w-[100px] shrink-0">
                                  <ListingCard listing={listing} compact />
                                </div>
                              </div>
                            </div>
                          </article>
                        );
                      })}
                    </div>
                  )}

                  {sortedListings.length > 0 && listingTotalPages > 1 && (
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                      <p className="text-sm text-neutral-600">
                        Affichage {listingRangeStart}-{listingRangeEnd} sur {listingTotal} annonces
                      </p>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => goToListingPage(listingsPage - 1)}
                          disabled={listingsPage === 1}
                          className="px-3 py-2 rounded-lg border border-neutral-300 bg-white text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          Précédent
                        </button>

                        {listingPageNumbers[0] > 1 && (
                          <>
                            <button
                              onClick={() => goToListingPage(1)}
                              className="px-3 py-2 rounded-lg border border-neutral-300 bg-white text-sm"
                            >
                              1
                            </button>
                            {listingPageNumbers[0] > 2 && (
                              <span className="px-1 text-neutral-500">…</span>
                            )}
                          </>
                        )}

                        {listingPageNumbers.map((page) => (
                          <button
                            key={page}
                            onClick={() => goToListingPage(page)}
                            className={`px-3 py-2 rounded-lg text-sm border ${
                              listingsPage === page
                                ? "bg-blue-600 border-blue-600 text-white"
                                : "border-neutral-300 bg-white"
                            }`}
                          >
                            {page}
                          </button>
                        ))}

                        {listingPageNumbers[listingPageNumbers.length - 1] < listingTotalPages && (
                          <>
                            {listingPageNumbers[listingPageNumbers.length - 1] < listingTotalPages - 1 && (
                              <span className="px-1 text-neutral-500">…</span>
                            )}
                            <button
                              onClick={() => goToListingPage(listingTotalPages)}
                              className="px-3 py-2 rounded-lg border border-neutral-300 bg-white text-sm"
                            >
                              {listingTotalPages}
                            </button>
                          </>
                        )}

                        <button
                          onClick={() => goToListingPage(listingsPage + 1)}
                          disabled={listingsPage === listingTotalPages}
                          className="px-3 py-2 rounded-lg border border-neutral-300 bg-white text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          Suivant
                        </button>
                      </div>
                    </div>
                  )}
                </section>
              )}

              {!loading && stats && activeTab === "orders" && (
                <section className="space-y-4">
                  <div className="flex flex-wrap items-center gap-3 justify-between">
                    <h2 className="text-lg font-semibold">Commandes</h2>
                    <div className="flex items-center gap-2 text-sm">
                      <span className="text-neutral-600">Période :</span>
                      {(["day", "month", "year"] as PeriodKey[]).map((key) => (
                        <button
                          key={key}
                          onClick={() => setPeriod(key)}
                          className={`px-3 py-1 rounded-md border text-sm ${
                            period === key
                              ? "bg-blue-50 border-blue-500 text-blue-700"
                              : "bg-white border-neutral-200 text-neutral-700"
                          }`}
                        >
                          {key === "day" && "Par jour"}
                          {key === "month" && "Par mois"}
                          {key === "year" && "Par année"}
                        </button>
                      ))}
                    </div>
                  </div>

                  {ordersBuckets.length === 0 ? (
                    <div className="p-6 bg-white rounded-xl border border-dashed border-neutral-200 text-neutral-600">
                      Aucune commande à afficher pour cette période.
                    </div>
                  ) : (
                    <div className="bg-white border border-neutral-200 rounded-xl p-4 shadow-sm space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
                        <div className="flex flex-wrap gap-2">
                          {allStatusKeys.map((status) => (
                            <div key={status} className="flex items-center gap-2">
                              <span
                                className="w-3 h-3 rounded-sm"
                                style={{ backgroundColor: STATUS_COLORS[status] ?? "#9ca3af" }}
                              />
                              <span className="text-neutral-700">{formatStatus(status)}</span>
                            </div>
                          ))}
                        </div>
                        <div className="px-3 py-1 rounded-md bg-blue-50 border border-blue-100 text-blue-700 font-semibold">
                          Total commandes : {totalOrders}
                        </div>
                      </div>

                      <div className="flex items-end gap-4 overflow-x-auto pb-2">
                        {ordersBuckets.map((bucket) => {
                          const total = totalFromCounts(bucket.counts);
                          const barHeightPct =
                            maxBucketTotal > 0 ? Math.max((total / maxBucketTotal) * 100, 6) : 0;

                          return (
                            <div
                              key={bucket.label}
                              className="flex flex-col items-center min-w-[80px] gap-2"
                            >
                              <div className="flex items-end h-56 w-full">
                                <div
                                  className="flex flex-col justify-end w-full rounded-md overflow-hidden bg-neutral-100"
                                  style={{ height: `${barHeightPct}%` }}
                                >
                                  {allStatusKeys.map((status) => {
                                    const count = bucket.counts[status] ?? 0;
                                    if (total === 0 || count === 0) return null;
                                    const height = (count / total) * 100;
                                    return (
                                      <div
                                        key={status}
                                        className="w-full"
                                        style={{
                                          height: `${height}%`,
                                          backgroundColor: STATUS_COLORS[status] ?? "#9ca3af",
                                        }}
                                      />
                                    );
                                  })}
                                </div>
                              </div>
                              <div className="text-xs text-neutral-700 text-center">
                                <div className="font-semibold">{total}</div>
                                <div className="text-neutral-500">{bucket.label}</div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </section>
              )}

              {!loading && stats && activeTab === "clients" && (
                <section className="space-y-4">
                  <div className="flex items-center justify-between gap-3">
                    <h2 className="text-lg font-semibold">Clients</h2>
                    <p className="text-sm text-neutral-600">
                      Liste des clients ayant acheté vos articles.
                    </p>
                  </div>

                  {stats.clients.length === 0 ? (
                    <div className="p-6 bg-white rounded-xl border border-dashed border-neutral-200 text-neutral-600">
                      Aucune commande client pour le moment.
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {clientsPaginated.map((client, index) => {
                        return (<div
  key={client.clientId ?? client.name ?? `${client.ordersCount}-${index}`}
  className="bg-white rounded-xl border border-neutral-200 shadow-sm p-4"
>
  <div className="flex items-center justify-between gap-4">

    {/* LEFT — CLIENT CARD */}
    <div className="flex-1 max-w-[520px]">
      <ClientCard
        clientId={client.clientId as number}
        name={client.name}
        padding="p-3"
        avatarSize={56}
      />
    </div>

    {/* RIGHT — ORDERS COUNT */}
<div className="shrink-0 flex flex-col justify-center items-start text-sm text-neutral-700 min-w-[140px]">
        <div className="font-semibold text-base">
        {client.ordersCount}{" commandes"}
      </div>
</div>

  </div>
</div>

                        );
                      })}
                    </div>
                  )}

                  {stats.clients.length > 0 && clientTotalPages > 1 && (
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                      <p className="text-sm text-neutral-600">
                        Affichage {clientRangeStart}-{clientRangeEnd} sur {clientTotal} clients
                      </p>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => goToClientPage(clientsPage - 1)}
                          disabled={clientsPage === 1}
                          className="px-3 py-2 rounded-lg border border-neutral-300 bg-white text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          Précédent
                        </button>

                        {clientPageNumbers[0] > 1 && (
                          <>
                            <button
                              onClick={() => goToClientPage(1)}
                              className="px-3 py-2 rounded-lg border border-neutral-300 bg-white text-sm"
                            >
                              1
                            </button>
                            {clientPageNumbers[0] > 2 && (
                              <span className="px-1 text-neutral-500">…</span>
                            )}
                          </>
                        )}

                        {clientPageNumbers.map((page) => (
                          <button
                            key={page}
                            onClick={() => goToClientPage(page)}
                            className={`px-3 py-2 rounded-lg text-sm border ${
                              clientsPage === page
                                ? "bg-blue-600 border-blue-600 text-white"
                                : "border-neutral-300 bg-white"
                            }`}
                          >
                            {page}
                          </button>
                        ))}

                        {clientPageNumbers[clientPageNumbers.length - 1] < clientTotalPages && (
                          <>
                            {clientPageNumbers[clientPageNumbers.length - 1] < clientTotalPages - 1 && (
                              <span className="px-1 text-neutral-500">…</span>
                            )}
                            <button
                              onClick={() => goToClientPage(clientTotalPages)}
                              className="px-3 py-2 rounded-lg border border-neutral-300 bg-white text-sm"
                            >
                              {clientTotalPages}
                            </button>
                          </>
                        )}

                        <button
                          onClick={() => goToClientPage(clientsPage + 1)}
                          disabled={clientsPage === clientTotalPages}
                          className="px-3 py-2 rounded-lg border border-neutral-300 bg-white text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          Suivant
                        </button>
                      </div>
                    </div>
                  )}
                </section>
              )}
            </>
          )}
        </div>
      </main>
    </Protected>
  );
}
