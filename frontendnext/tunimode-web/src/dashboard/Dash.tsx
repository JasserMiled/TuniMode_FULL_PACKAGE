"use client";

import { useCallback } from "react";
import { useQuery } from "@tanstack/react-query";

import AppHeader from "@/src/components/AppHeader";
import TabMenu from "@/src/components/TabMenu";
import { Protected } from "@/src/components/app/Protected";
import { useAuth } from "@/src/context/AuthContext";

import AccountsTab from "./components/AccountsTab";
import ListingsTab from "./components/ListingsTab";
import OrdersTab from "./components/OrdersTab";
import RevenueTab from "./components/RevenueTab";
import CommissionsTab from "./components/CommissionsTab";
import { useDashboardFilters } from "./hooks/useDashboardFilters";
import { dashboardQueryOptions } from "./services/dashboardQueries";
import { createEmptyDashboardStats } from "./services/dashboardTypes";

export default function Dash() {
  const { user } = useAuth();
  const role = user?.role?.toLowerCase();
  const isAdminSupport = role === "admin" || role === "support";

  const {
    activeTab,
    setActiveTab,
    period,
    setPeriod,
    referenceDate,
    setReferenceDate,
    periodOptions,
  } = useDashboardFilters();

  const dashboardQuery = useQuery({
    ...dashboardQueryOptions(period, referenceDate),
    enabled: isAdminSupport,
  });

  const handleNavigate = useCallback(
    (direction: "previous" | "next") => {
      if (period === "all") {
        return;
      }
      setReferenceDate((previous) => {
        const next = new Date(previous);
        const delta = direction === "previous" ? -1 : 1;
        if (period === "day") {
          next.setMonth(next.getMonth() + delta);
        } else {
          next.setFullYear(next.getFullYear() + delta);
        }
        return next;
      });
    },
    [period, setReferenceDate]
  );

  const stats = dashboardQuery.data ?? createEmptyDashboardStats(period);
  const loading = dashboardQuery.isLoading;
  const error =
    dashboardQuery.error instanceof Error ? dashboardQuery.error.message : null;

  return (
    <Protected>
      <main className="min-h-screen bg-background text-foreground">
        <AppHeader />

        <div className="max-w-6xl mx-auto px-4 py-8 space-y-6">
          <div className="space-y-2">
            <div className="flex flex-wrap justify-between items-center gap-3">
              <h1 className="text-2xl font-semibold">Tableau de bord</h1>
              <p className="text-sm text-neutral-600">
                Vue d&apos;ensemble des annonces, commandes, revenus et comptes.
              </p>
            </div>
          </div>

          {!isAdminSupport && (
            <div className="p-6 bg-white rounded-xl border shadow-sm">
              <p className="font-semibold mb-2">Accès réservé</p>
              <p className="text-neutral-600">
                Ce tableau de bord est accessible uniquement aux comptes admin et
                support.
              </p>
            </div>
          )}

          {isAdminSupport && (
            <>
              <TabMenu
                activeKey={activeTab}
                onChange={(key) => setActiveTab(key as typeof activeTab)}
                tabs={[
                  { key: "listings", label: "Annonces" },
                  { key: "orders", label: "Commandes" },
                  { key: "revenue", label: "Revenus" },
                  { key: "commissions", label: "Commissions" },
                  { key: "accounts", label: "Comptes" },
                ]}
              />

              {error && (
                <div className="p-4 rounded-lg bg-red-50 border border-red-200 text-red-700">
                  {error}
                </div>
              )}

              {loading && (
                <div className="p-4 bg-white rounded-xl border shadow-sm">
                  Chargement du tableau de bord…
                </div>
              )}

              {!loading && activeTab === "listings" && (
                <ListingsTab
                  data={stats.listings}
                  period={period}
                  referenceDate={referenceDate}
                  periodOptions={periodOptions}
                  onPeriodChange={setPeriod}
                  onNavigate={handleNavigate}
                />
              )}

              {!loading && activeTab === "orders" && (
                <OrdersTab
                  data={stats.orders}
                  period={period}
                  referenceDate={referenceDate}
                  periodOptions={periodOptions}
                  onPeriodChange={setPeriod}
                  onNavigate={handleNavigate}
                />
              )}

              {!loading && activeTab === "revenue" && (
                <RevenueTab
                  data={stats.revenue}
                  period={period}
                  referenceDate={referenceDate}
                  periodOptions={periodOptions}
                  onPeriodChange={setPeriod}
                  onNavigate={handleNavigate}
                />
              )}

              {!loading && activeTab === "accounts" && (
                <AccountsTab
                  data={stats.accounts}
                  period={period}
                  referenceDate={referenceDate}
                  periodOptions={periodOptions}
                  onPeriodChange={setPeriod}
                  onNavigate={handleNavigate}
                />
              )}

              {!loading && activeTab === "commissions" && <CommissionsTab />}
            </>
          )}
        </div>
      </main>
    </Protected>
  );
}
