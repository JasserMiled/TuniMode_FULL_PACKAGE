"use client";

import { useEffect, useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import DashboardEmptyState from "./DashboardEmptyState";
import StatCard from "./StatCard";
import { commissionsClient } from "@/src/services/commissionsClient";
import { formatCurrency } from "../utils/formatters";
import type { SellerCommission } from "@/src/models/Commission";

const formatMonthLabel = (value: string) =>
  new Intl.DateTimeFormat("fr-FR", {
    month: "long",
    year: "numeric",
  }).format(new Date(value));

const statusLabels: Record<string, string> = {
  paid: "Payée",
  unpaid: "En attente",
  overdue: "En retard",
};

const statusClasses: Record<string, string> = {
  paid: "bg-emerald-100 text-emerald-700",
  unpaid: "bg-amber-100 text-amber-700",
  overdue: "bg-rose-100 text-rose-700",
};

const sumBy = (items: SellerCommission[], key: keyof SellerCommission) =>
  items.reduce((acc, item) => acc + Number(item[key] ?? 0), 0);

export default function CommissionsTab() {
  const queryClient = useQueryClient();
  const [monthFilter, setMonthFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sellerFilter, setSellerFilter] = useState("");
  const [selectedSeller, setSelectedSeller] = useState<number | null>(null);
  const [selectedYear, setSelectedYear] = useState<number | null>(null);
  const currentYear = new Date().getFullYear();

  const commissionsQuery = useQuery({
    queryKey: ["admin-commissions", monthFilter, statusFilter, sellerFilter],
    queryFn: () =>
      commissionsClient.fetchAdminCommissions({
        month: monthFilter || undefined,
        status: statusFilter === "all" ? undefined : statusFilter,
        seller: sellerFilter || undefined,
      }),
  });

  const generateMutation = useMutation({
    mutationFn: (month?: string) =>
      commissionsClient.generateMonthlyCommissions(month),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-commissions"] });
    },
  });

  const payMutation = useMutation({
    mutationFn: (payload: { sellerUserId: number; commissionMonth: string }) =>
      commissionsClient.payCommission(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-commissions"] });
    },
  });

  const detailQuery = useQuery({
    queryKey: ["admin-commissions", "detail", selectedSeller],
    queryFn: () =>
      commissionsClient.fetchAdminCommissions({
        seller: selectedSeller ? String(selectedSeller) : undefined,
      }),
    enabled: Boolean(selectedSeller),
  });

  const summary = commissionsQuery.data?.summary;
  const rows = commissionsQuery.data?.commissions ?? [];

  const yearlyTotals = useMemo(() => {
    const totals = new Map<number, number>();
    rows.forEach((row) => {
      const year = Number(row.commissionMonth?.split("-")[0]);
      if (!Number.isFinite(year)) {
        return;
      }
      totals.set(year, (totals.get(year) ?? 0) + row.totalCommission);
    });
    return Array.from(totals.entries())
      .sort((a, b) => b[0] - a[0])
      .map(([year, total]) => ({ year, total }));
  }, [rows]);

  useEffect(() => {
    if (yearlyTotals.length === 0) {
      setSelectedYear(null);
      return;
    }

    setSelectedYear((previous) => {
      if (previous && yearlyTotals.some((item) => item.year === previous)) {
        return previous;
      }

      if (yearlyTotals.some((item) => item.year === currentYear)) {
        return currentYear;
      }

      return yearlyTotals[0].year;
    });
  }, [currentYear, yearlyTotals]);

  const selectedYearTotal = yearlyTotals.find(
    (item) => item.year === selectedYear
  );

  const detailRows = detailQuery.data?.commissions ?? [];
  const detailTotals = useMemo(() => {
    return {
      totalCommission: sumBy(detailRows, "totalCommission"),
      paidCommission: detailRows
        .filter((row) => row.isPaid)
        .reduce((acc, row) => acc + row.totalCommission, 0),
      unpaidCommission: detailRows
        .filter((row) => !row.isPaid)
        .reduce((acc, row) => acc + row.totalCommission, 0),
    };
  }, [detailRows]);

  const handleGenerate = () => {
    generateMutation.mutate(monthFilter || undefined);
  };

  const handleMarkPaid = (row: SellerCommission) => {
    payMutation.mutate({
      sellerUserId: row.sellerUserId,
      commissionMonth: row.commissionMonth,
    });
  };

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold">Commissions</h2>
          <p className="text-sm text-neutral-500">
            Suivi des commissions prélevées par vendeur.
          </p>
        </div>
        <button
          type="button"
          onClick={handleGenerate}
          className="px-4 py-2 text-sm font-semibold rounded-md border border-blue-500 text-blue-700 hover:bg-blue-50 disabled:opacity-50"
          disabled={generateMutation.isPending}
        >
          {generateMutation.isPending
            ? "Génération en cours…"
            : "Générer le mois"}
        </button>
      </div>

      {commissionsQuery.error instanceof Error && (
        <div className="p-4 rounded-lg bg-red-50 border border-red-200 text-red-700">
          {commissionsQuery.error.message}
        </div>
      )}

      <div className="bg-white border border-neutral-200 rounded-xl p-4 shadow-sm space-y-4">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            label="Total commissions"
            value={formatCurrency(summary?.totalCommission ?? 0)}
            description="Depuis le lancement"
          />
          <StatCard
            label="Ce mois-ci"
            value={formatCurrency(summary?.thisMonthCommission ?? 0)}
            description="Commissions du mois"
          />
          <StatCard
            label="Impayées"
            value={formatCurrency(summary?.unpaidCommission ?? 0)}
            description="Somme en attente"
          />
          <StatCard
            label="Dernier paiement"
            value={
              summary?.lastPaymentDate
                ? new Date(summary.lastPaymentDate).toLocaleDateString("fr-FR")
                : "—"
            }
            description="Date la plus récente"
          />
        </div>
        <div className="border-t border-neutral-100 pt-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="text-sm font-semibold text-neutral-700">
              Commissions par année
            </h3>
            {yearlyTotals.length > 0 && (
              <label className="flex items-center gap-2 text-xs text-neutral-500">
                Année
                <select
                  value={selectedYear ?? ""}
                  onChange={(event) =>
                    setSelectedYear(
                      event.target.value ? Number(event.target.value) : null
                    )
                  }
                  className="px-2 py-1 border rounded-md text-sm text-neutral-700"
                >
                  {yearlyTotals.map((item) => (
                    <option key={item.year} value={item.year}>
                      {item.year}
                    </option>
                  ))}
                </select>
              </label>
            )}
          </div>
          {yearlyTotals.length === 0 ? (
            <p className="text-sm text-neutral-500 mt-2">
              Aucune commission annuelle disponible.
            </p>
          ) : (
            selectedYearTotal && (
              <div className="grid gap-3 mt-3 sm:grid-cols-2 lg:grid-cols-4">
                <StatCard
                  label={String(selectedYearTotal.year)}
                  value={formatCurrency(selectedYearTotal.total)}
                  description="Total annuel"
                />
              </div>
            )
          )}
        </div>
      </div>

      <div className="bg-white border border-neutral-200 rounded-xl p-4 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex flex-col gap-1">
            <label className="text-xs text-neutral-500">Vendeur</label>
            <input
              value={sellerFilter}
              onChange={(event) => setSellerFilter(event.target.value)}
              placeholder="Nom, email ou boutique"
              className="px-3 py-2 border rounded-md text-sm"
            />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-xs text-neutral-500">Mois</label>
            <input
              type="month"
              value={monthFilter}
              onChange={(event) => setMonthFilter(event.target.value)}
              className="px-3 py-2 border rounded-md text-sm"
            />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-xs text-neutral-500">Statut</label>
            <select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
              className="px-3 py-2 border rounded-md text-sm"
            >
              <option value="all">Tous</option>
              <option value="paid">Payées</option>
              <option value="unpaid">En attente</option>
              <option value="overdue">En retard</option>
            </select>
          </div>
        </div>

        {commissionsQuery.isLoading ? (
          <div className="p-4 bg-white rounded-xl border shadow-sm">
            Chargement des commissions…
          </div>
        ) : rows.length === 0 ? (
          <DashboardEmptyState message="Aucune commission trouvée." />
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead className="text-left text-neutral-500">
                <tr>
                  <th className="py-2 pr-4">Vendeur</th>
                  <th className="py-2 pr-4">Mois</th>
                  <th className="py-2 pr-4">Ventes</th>
                  <th className="py-2 pr-4">Commandes</th>
                  <th className="py-2 pr-4">Commission</th>
                  <th className="py-2 pr-4">Statut</th>
                  <th className="py-2">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {rows.map((row) => (
                  <tr key={`${row.sellerUserId}-${row.commissionMonth}`}>
                    <td className="py-3 pr-4">
                      <div className="font-semibold text-neutral-800">
                        {row.sellerName || row.shopName || "Vendeur"}
                      </div>
                      <div className="text-xs text-neutral-500">
                        {row.sellerEmail ?? "—"}
                      </div>
                    </td>
                    <td className="py-3 pr-4 capitalize">
                      {formatMonthLabel(row.commissionMonth)}
                    </td>
                    <td className="py-3 pr-4">{formatCurrency(row.totalSales)}</td>
                    <td className="py-3 pr-4">{row.totalOrders}</td>
                    <td className="py-3 pr-4 font-semibold">
                      {formatCurrency(row.totalCommission)}
                    </td>
                    <td className="py-3 pr-4">
                      <span
                        className={`px-2 py-1 rounded-full text-xs font-semibold ${
                          statusClasses[row.status]
                        }`}
                      >
                        {statusLabels[row.status] ?? row.status}
                      </span>
                    </td>
                    <td className="py-3">
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => handleMarkPaid(row)}
                          className="px-3 py-1 text-xs font-semibold rounded-md border border-emerald-500 text-emerald-700 hover:bg-emerald-50 disabled:opacity-50"
                          disabled={
                            row.isPaid ||
                            payMutation.isPending ||
                            generateMutation.isPending
                          }
                        >
                          Marquer payée
                        </button>
                        <button
                          type="button"
                          onClick={() => setSelectedSeller(row.sellerUserId)}
                          className="px-3 py-1 text-xs font-semibold rounded-md border border-neutral-300 text-neutral-700 hover:bg-neutral-100"
                        >
                          Voir détail
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {selectedSeller && (
        <div className="bg-white border border-neutral-200 rounded-xl p-4 shadow-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-lg font-semibold">Détail vendeur</h3>
              <p className="text-sm text-neutral-500">
                Historique mensuel des commissions du vendeur.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setSelectedSeller(null)}
              className="px-3 py-1 text-xs font-semibold rounded-md border border-neutral-300 text-neutral-700 hover:bg-neutral-100"
            >
              Fermer
            </button>
          </div>

          {detailQuery.isLoading ? (
            <div className="p-4 bg-white rounded-xl border shadow-sm">
              Chargement du détail vendeur…
            </div>
          ) : detailRows.length === 0 ? (
            <DashboardEmptyState message="Aucune commission pour ce vendeur." />
          ) : (
            <>
              <div className="grid gap-3 sm:grid-cols-3">
                <StatCard
                  label="Total"
                  value={formatCurrency(detailTotals.totalCommission)}
                  description="Toutes périodes"
                />
                <StatCard
                  label="Payées"
                  value={formatCurrency(detailTotals.paidCommission)}
                  description="Montant réglé"
                />
                <StatCard
                  label="En attente"
                  value={formatCurrency(detailTotals.unpaidCommission)}
                  description="Montant restant"
                />
              </div>
              <div className="overflow-x-auto">
                <table className="min-w-full text-sm">
                  <thead className="text-left text-neutral-500">
                    <tr>
                      <th className="py-2 pr-4">Mois</th>
                      <th className="py-2 pr-4">Ventes</th>
                      <th className="py-2 pr-4">Commandes</th>
                      <th className="py-2 pr-4">Commission</th>
                      <th className="py-2 pr-4">Statut</th>
                      <th className="py-2">Payée le</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {detailRows.map((row) => (
                      <tr key={`${row.sellerUserId}-${row.commissionMonth}-detail`}>
                        <td className="py-3 pr-4 capitalize">
                          {formatMonthLabel(row.commissionMonth)}
                        </td>
                        <td className="py-3 pr-4">
                          {formatCurrency(row.totalSales)}
                        </td>
                        <td className="py-3 pr-4">{row.totalOrders}</td>
                        <td className="py-3 pr-4 font-semibold">
                          {formatCurrency(row.totalCommission)}
                        </td>
                        <td className="py-3 pr-4">
                          <span
                            className={`px-2 py-1 rounded-full text-xs font-semibold ${
                              statusClasses[row.status]
                            }`}
                          >
                            {statusLabels[row.status] ?? row.status}
                          </span>
                        </td>
                        <td className="py-3">
                          {row.paidAt
                            ? new Date(row.paidAt).toLocaleDateString("fr-FR")
                            : "—"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>
      )}
    </section>
  );
}
