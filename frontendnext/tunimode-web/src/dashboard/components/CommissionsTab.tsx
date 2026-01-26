"use client";

import { useEffect, useMemo, useState } from "react";

import CommissionsFilters from "@/src/dashboard/commissions/components/CommissionsFilters";
import CommissionsSummaryCards from "@/src/dashboard/commissions/components/CommissionsSummaryCards";
import CommissionsTable from "@/src/dashboard/commissions/components/CommissionsTable";
import SellerCommissionDetail from "@/src/dashboard/commissions/components/SellerCommissionDetail";
import { useAdminCommissions } from "@/src/dashboard/commissions/hooks/useAdminCommissions";
import { useCommissionDetails } from "@/src/dashboard/commissions/hooks/useCommissionDetails";
import { useCommissionMutations } from "@/src/dashboard/commissions/hooks/useCommissionMutations";

export default function CommissionsTab() {
  const [monthFilter, setMonthFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sellerFilter, setSellerFilter] = useState("");
  const [selectedYear, setSelectedYear] = useState<number | null>(null);
  const currentYear = new Date().getFullYear();

  const { rows, summary, yearlyTotals, isLoading, error } = useAdminCommissions({
    month: monthFilter,
    status: statusFilter,
    seller: sellerFilter,
  });

  const { generateMonthlyCommissions, payCommission, isGenerating, isPaying } =
    useCommissionMutations();

  const {
    selectedSeller,
    setSelectedSeller,
    detailRows,
    detailTotals,
    isLoading: isDetailLoading,
  } = useCommissionDetails();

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

  const selectedYearTotal = useMemo(
    () => yearlyTotals.find((item) => item.year === selectedYear),
    [selectedYear, yearlyTotals]
  );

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
          onClick={() => generateMonthlyCommissions(monthFilter || undefined)}
          className="px-4 py-2 text-sm font-semibold rounded-md border border-blue-500 text-blue-700 hover:bg-blue-50 disabled:opacity-50"
          disabled={isGenerating}
        >
          {isGenerating ? "Génération en cours…" : "Générer le mois"}
        </button>
      </div>

      {error instanceof Error && (
        <div className="p-4 rounded-lg bg-red-50 border border-red-200 text-red-700">
          {error.message}
        </div>
      )}

      <CommissionsSummaryCards
        summary={summary}
        yearlyTotals={yearlyTotals}
        selectedYear={selectedYear}
        selectedYearTotal={selectedYearTotal}
        onYearChange={setSelectedYear}
      />

      <div className="bg-white border border-neutral-200 rounded-xl p-4 shadow-sm space-y-4">
        <CommissionsFilters
          sellerFilter={sellerFilter}
          monthFilter={monthFilter}
          statusFilter={statusFilter}
          onSellerChange={setSellerFilter}
          onMonthChange={setMonthFilter}
          onStatusChange={setStatusFilter}
        />

        <CommissionsTable
          rows={rows}
          isLoading={isLoading}
          isGenerating={isGenerating}
          isPaying={isPaying}
          onMarkPaid={payCommission}
          onSelectSeller={setSelectedSeller}
        />
      </div>

      {selectedSeller && (
        <SellerCommissionDetail
          isLoading={isDetailLoading}
          rows={detailRows}
          totals={detailTotals}
          onClose={() => setSelectedSeller(null)}
        />
      )}
    </section>
  );
}
