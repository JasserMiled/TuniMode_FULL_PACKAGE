import DashboardEmptyState from "@/src/dashboard/components/DashboardEmptyState";
import StatCard from "@/src/dashboard/components/StatCard";
import { formatCurrency } from "@/src/dashboard/utils/formatters";
import type { SellerCommission } from "@/src/models/Commission";
import type { DetailTotals } from "@/src/dashboard/commissions/domain/commissionsDomain";
import {
  formatMonthLabel,
  statusClasses,
  statusLabels,
} from "@/src/dashboard/commissions/domain/commissionsDomain";

type SellerCommissionDetailProps = {
  isLoading: boolean;
  rows: SellerCommission[];
  totals: DetailTotals;
  onClose: () => void;
};

const SellerCommissionDetail = ({
  isLoading,
  rows,
  totals,
  onClose,
}: SellerCommissionDetailProps) => (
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
        onClick={onClose}
        className="px-3 py-1 text-xs font-semibold rounded-md border border-neutral-300 text-neutral-700 hover:bg-neutral-100"
      >
        Fermer
      </button>
    </div>

    {isLoading ? (
      <div className="p-4 bg-white rounded-xl border shadow-sm">
        Chargement du détail vendeur…
      </div>
    ) : rows.length === 0 ? (
      <DashboardEmptyState message="Aucune commission pour ce vendeur." />
    ) : (
      <>
        <div className="grid gap-3 sm:grid-cols-3">
          <StatCard
            label="Total"
            value={formatCurrency(totals.totalCommission)}
            description="Toutes périodes"
          />
          <StatCard
            label="Payées"
            value={formatCurrency(totals.paidCommission)}
            description="Montant réglé"
          />
          <StatCard
            label="En attente"
            value={formatCurrency(totals.unpaidCommission)}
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
              {rows.map((row) => (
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
);

export default SellerCommissionDetail;
