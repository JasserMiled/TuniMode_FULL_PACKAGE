import StatCard from "@/src/dashboard/components/StatCard";
import { formatCurrency } from "@/src/dashboard/utils/formatters";
import type { CommissionSummary } from "@/src/models/Commission";
import type { YearlyTotal } from "@/src/dashboard/commissions/domain/commissionsDomain";

type CommissionsSummaryCardsProps = {
  summary?: CommissionSummary;
  yearlyTotals: YearlyTotal[];
  selectedYear: number | null;
  selectedYearTotal?: YearlyTotal;
  onYearChange: (year: number | null) => void;
};

const CommissionsSummaryCards = ({
  summary,
  yearlyTotals,
  selectedYear,
  selectedYearTotal,
  onYearChange,
}: CommissionsSummaryCardsProps) => (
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
                onYearChange(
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
);

export default CommissionsSummaryCards;
