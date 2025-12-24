"use client";

import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";

import AppHeader from "@/src/components/AppHeader";
import TabMenu from "@/src/components/TabMenu";
import { Protected } from "@/src/components/app/Protected";
import { useAuth } from "@/src/context/AuthContext";

import ListingsStatsTab from "./ListingsStatsTab";
import OrdersStatsTab from "./OrdersStatsTab";
import ClientsStatsTab from "./ClientsStatsTab";

import { queryKeys } from "@/src/services/queryKeys";
import { sellerStatsQueryOptions } from "@/src/services/queries";

type TabKey = "listings" | "orders" | "clients";
type PeriodKey = "day" | "month" | "year";
type SortKey = "date" | "orders" | "status";

const LISTINGS_PAGE_SIZE = 6;
const CLIENTS_PAGE_SIZE = 6;

export default function Page() {
  const { user } = useAuth();

  const isSeller = (user?.role ?? "").toLowerCase() === "seller";

  const [activeTab, setActiveTab] = useState<TabKey>("listings");
  const [period, setPeriod] = useState<PeriodKey>("month");

  const [sortBy, setSortBy] = useState<SortKey>("date");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");

  const [listingsPage, setListingsPage] = useState(1);
  const [clientsPage, setClientsPage] = useState(1);

  const statsQuery = useQuery({
    ...sellerStatsQueryOptions(period),
    queryKey: queryKeys.sellerStats(period),
    enabled: isSeller,
  });

  const stats = statsQuery.data ?? null;
  const loading = statsQuery.isLoading;
  const error =
    statsQuery.error instanceof Error ? statsQuery.error.message : null;

  const listingTotal = stats?.listings.length ?? 0;
  const clientTotal = stats?.clients.length ?? 0;

  const listingTotalPages = Math.max(
    1,
    Math.ceil(listingTotal / LISTINGS_PAGE_SIZE)
  );
  const clientTotalPages = Math.max(
    1,
    Math.ceil(clientTotal / CLIENTS_PAGE_SIZE)
  );

  useEffect(() => {
    setListingsPage(1);
  }, [stats?.listings]);

  useEffect(() => {
    setClientsPage(1);
  }, [stats?.clients]);

  return (
    <Protected>
      <main className="min-h-screen bg-background text-foreground">
        <AppHeader />

        <div className="max-w-6xl mx-auto px-4 py-8 space-y-6">
          {/* HEADER */}
          <div className="space-y-2">
            <div className="flex flex-wrap justify-between items-center gap-3">
              <h1 className="text-2xl font-semibold">Statistiques</h1>
              <p className="text-sm text-neutral-600">
                Visualisez les performances de vos annonces, commandes et clients.
              </p>
            </div>
          </div>

          {/* NOT SELLER */}
          {!isSeller && (
            <div className="p-6 bg-white rounded-xl border shadow-sm">
              <p className="font-semibold mb-2">Accès réservé aux vendeurs</p>
              <p className="text-neutral-600">
                Connectez-vous avec un compte vendeur pour consulter vos statistiques.
              </p>
            </div>
          )}

          {/* SELLER CONTENT */}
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
                <div className="p-4 bg-white rounded-xl border shadow-sm">
                  Chargement des statistiques…
                </div>
              )}

              {!loading && stats && activeTab === "listings" && (
                <section className="space-y-4">
                  {/* SORT CONTROLS */}
                  <div className="flex flex-wrap justify-between items-center gap-3">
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
                        onClick={() =>
                          setSortDir(sortDir === "asc" ? "desc" : "asc")
                        }
                        className="text-sm px-2 py-1 border rounded-md bg-white"
                      >
                        {sortDir === "asc" ? "↑" : "↓"}
                      </button>
                    </div>
                  </div>

                  <ListingsStatsTab
                    listings={stats.listings}
                    page={listingsPage}
                    pageSize={LISTINGS_PAGE_SIZE}
                    sortBy={sortBy}
                    sortDir={sortDir}
                  />
                </section>
              )}

              {!loading && stats && activeTab === "orders" && (
                <section className="space-y-4">
                  <div className="flex flex-wrap justify-between items-center gap-3">
                    <h2 className="text-lg font-semibold">Commandes</h2>
                    <div className="flex items-center gap-2 text-sm">
                      <span className="text-neutral-600">Période :</span>
                      {(["day", "month", "year"] as PeriodKey[]).map((key) => (
                        <button
                          key={key}
                          onClick={() => setPeriod(key)}
                          className={`px-3 py-1 rounded-md border ${
                            period === key
                              ? "bg-blue-50 border-blue-500 text-blue-700"
                              : "bg-white border-neutral-200"
                          }`}
                        >
                          {key === "day" && "Par jour"}
                          {key === "month" && "Par mois"}
                          {key === "year" && "Par année"}
                        </button>
                      ))}
                    </div>
                  </div>

                  <OrdersStatsTab buckets={stats.orders?.buckets ?? []} />
                </section>
              )}

              {!loading && stats && activeTab === "clients" && (
                <section className="space-y-4">
                  <div className="flex justify-between items-center gap-3">
                    <h2 className="text-lg font-semibold">Clients</h2>
                    <p className="text-sm text-neutral-600">
                      Liste des clients ayant acheté vos articles.
                    </p>
                  </div>

                  <ClientsStatsTab
                    clients={stats.clients}
                    page={clientsPage}
                    pageSize={CLIENTS_PAGE_SIZE}
                  />
                </section>
              )}
            </>
          )}
        </div>
      </main>
    </Protected>
  );
}
