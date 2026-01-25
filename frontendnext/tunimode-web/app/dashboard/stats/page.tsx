"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";

import AppHeader from "@/src/components/AppHeader";
import TabMenu from "@/src/components/TabMenu";
import { Protected } from "@/src/components/app/Protected";
import { useAuth } from "@/src/context/AuthContext";

import ListingsContainer from "./tabs/listings/ListingsContainer";
import OrdersStatsTab from "./tabs/orders/OrdersStatsTab";
import ClientsStatsTab from "./tabs/clients/ClientsStatsTab";
import RevenueStatsTab from "./tabs/revenue/RevenueStatsTab";
import CommissionsStatsTab from "./tabs/commissions/CommissionsStatsTab";

import { queryKeys } from "@/src/services/queryKeys";
import {
  sellerCommissionsQueryOptions,
  sellerStatsQueryOptions,
} from "@/src/services/queries";

type TabKey = "listings" | "orders" | "clients" | "revenue" | "commissions";
type PeriodKey = "day" | "month" | "year" | "all";

export default function Page() {
  const { user } = useAuth();

  const isSeller = (user?.role ?? "").toLowerCase() === "seller";

  const [activeTab, setActiveTab] = useState<TabKey>("listings");
  const [period, setPeriod] = useState<PeriodKey>("day");

  const periodOptions: { key: PeriodKey; label: string }[] = [
    { key: "day", label: "Par jour" },
    { key: "month", label: "Par mois" },
    { key: "year", label: "Par année" },
    { key: "all", label: "Toute la période" },
  ];

  const statsQuery = useQuery({
    ...sellerStatsQueryOptions(period),
    queryKey: queryKeys.sellerStats(period),
    enabled: isSeller,
  });
  const allOrdersStatsQuery = useQuery({
    ...sellerStatsQueryOptions("all"),
    queryKey: queryKeys.sellerStats("all"),
    enabled: isSeller,
  });
  const commissionsQuery = useQuery({
    ...sellerCommissionsQueryOptions,
    enabled: isSeller,
  });

  const stats = statsQuery.data ?? null;
  const allOrdersStats = allOrdersStatsQuery.data ?? null;
  const commissionsData = commissionsQuery.data ?? null;
  const loading = statsQuery.isLoading;
  const commissionsLoading = commissionsQuery.isLoading;
  const error =
    statsQuery.error instanceof Error ? statsQuery.error.message : null;
  const commissionsError =
    commissionsQuery.error instanceof Error
      ? commissionsQuery.error.message
      : null;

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
                  { key: "revenue", label: "Revenus" },
                  { key: "clients", label: "Clients" },
                  { key: "commissions", label: "Commissions" },
                ]}
              />

              {error && (
                <div className="p-4 rounded-lg bg-red-50 border border-red-200 text-red-700">
                  {error}
                </div>
              )}
              {commissionsError && (
                <div className="p-4 rounded-lg bg-red-50 border border-red-200 text-red-700">
                  {commissionsError}
                </div>
              )}

              {loading && (
                <div className="p-4 bg-white rounded-xl border shadow-sm">
                  Chargement des statistiques…
                </div>
              )}

              {!loading && stats && activeTab === "listings" && (
                <ListingsContainer listings={stats.listings} />
              )}

              {!loading && stats && activeTab === "orders" && (
                <section className="space-y-4">
                  <div className="flex flex-wrap justify-between items-center gap-3">
                    <h2 className="text-lg font-semibold">Commandes</h2>
                    <div className="flex items-center gap-2 text-sm">
                      <span className="text-neutral-600">Période :</span>
                      {periodOptions.map((option) => (
                        <button
                          key={option.key}
                          onClick={() => setPeriod(option.key)}
                          className={`px-3 py-1 rounded-md border ${
                            period === option.key
                              ? "bg-blue-50 border-blue-500 text-blue-700"
                              : "bg-white border-neutral-200"
                          }`}
                        >
                          {option.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <OrdersStatsTab
                    buckets={stats.orders?.buckets ?? []}
                    allTimeBuckets={allOrdersStats?.orders?.buckets ?? []}
                    period={stats.orders?.period ?? period}
                  />
                </section>
              )}

              {!loading && stats && activeTab === "revenue" && (
                <section className="space-y-4">
                  <div className="flex flex-wrap justify-between items-center gap-3">
                    <h2 className="text-lg font-semibold">Revenus</h2>
                    <div className="flex items-center gap-2 text-sm">
                      <span className="text-neutral-600">Période :</span>
                      {periodOptions.map((option) => (
                        <button
                          key={option.key}
                          onClick={() => setPeriod(option.key)}
                          className={`px-3 py-1 rounded-md border ${
                            period === option.key
                              ? "bg-blue-50 border-blue-500 text-blue-700"
                              : "bg-white border-neutral-200"
                          }`}
                        >
                          {option.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <RevenueStatsTab
                    total={stats.revenues?.total ?? 0}
                    confirmedGross={stats.revenues?.confirmedGross ?? 0}
                    confirmedNet={stats.revenues?.confirmedNet ?? 0}
                    buckets={stats.revenues?.buckets ?? []}
                    byListing={stats.revenues?.byListing ?? []}
                    period={stats.revenues?.period ?? period}
                  />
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

                  <ClientsStatsTab clients={stats.clients} />
                </section>
              )}

              {!loading &&
                activeTab === "commissions" &&
                (commissionsLoading ? (
                  <div className="p-4 bg-white rounded-xl border shadow-sm">
                    Chargement des commissions…
                  </div>
                ) : (
                  commissionsData && (
                    <CommissionsStatsTab
                      summary={commissionsData.summary}
                      commissions={commissionsData.commissions}
                    />
                  )
                ))}
            </>
          )}
        </div>
      </main>
    </Protected>
  );
}
