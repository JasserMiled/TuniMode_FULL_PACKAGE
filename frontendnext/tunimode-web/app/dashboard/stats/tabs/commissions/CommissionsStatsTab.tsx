"use client";

import EmptyState from "../../components/EmptyState";
import type { CommissionSummary, SellerCommission } from "@/src/models/Commission";

const formatEuro = (value: number) =>
  new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: "EUR",
  }).format(value);

const formatMonth = (value: string) => {
  const [year, month] = value.split("-").map(Number);

  if (!year || !month || month < 1 || month > 12) {
    console.warn("Invalid commissionMonth:", value);
    return value;
  }

  const date = new Date(Date.UTC(year, month - 1, 1));

  return new Intl.DateTimeFormat("fr-FR", {
    month: "long",
    year: "numeric",
  }).format(date);
};


const statusStyles: Record<string, string> = {
  paid: "bg-emerald-100 text-emerald-700",
  unpaid: "bg-amber-100 text-amber-700",
  overdue: "bg-rose-100 text-rose-700",
};

const statusLabels: Record<string, string> = {
  paid: "Payée",
  unpaid: "En attente",
  overdue: "En retard",
};

type Props = {
  summary: CommissionSummary;
  commissions: SellerCommission[];
};

export default function CommissionsStatsTab({ summary, commissions }: Props) {
  return (
    <section className="space-y-6">
      <div className="bg-white border border-neutral-200 rounded-xl p-4 shadow-sm space-y-4">
        <div>
          <h2 className="text-lg font-semibold">Commissions</h2>
          <p className="text-sm text-neutral-500">
            Suivi mensuel des commissions prélevées par la plateforme.
          </p>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <div className="rounded-lg border border-neutral-200 bg-neutral-50 p-3">
            <p className="text-sm text-neutral-500">Total des commissions</p>
            <p className="text-lg font-semibold text-neutral-800">
              {formatEuro(summary.totalCommission)}
            </p>
            <p className="text-xs text-neutral-500">Depuis le début</p>
          </div>
          <div className="rounded-lg border border-neutral-200 bg-neutral-50 p-3">
            <p className="text-sm text-neutral-500">En attente de paiement</p>
            <p className="text-lg font-semibold text-neutral-800">
              {formatEuro(summary.unpaidCommission)}
            </p>
            <p className="text-xs text-neutral-500">Commissions non réglées</p>
          </div>
          <div className="rounded-lg border border-neutral-200 bg-neutral-50 p-3">
            <p className="text-sm text-neutral-500">Dernier paiement</p>
            <p className="text-lg font-semibold text-neutral-800">
              {summary.lastPaymentDate
                ? new Date(summary.lastPaymentDate).toLocaleDateString("fr-FR")
                : "—"}
            </p>
            <p className="text-xs text-neutral-500">Date du dernier versement</p>
          </div>
        </div>
      </div>

      <div className="bg-white border border-neutral-200 rounded-xl p-4 shadow-sm space-y-4">
        <div>
          <h3 className="text-lg font-semibold">Historique mensuel</h3>
          <p className="text-sm text-neutral-500">
            Détail des commissions par mois.
          </p>
        </div>

        {commissions.length === 0 ? (
          <EmptyState message="Aucune commission enregistrée pour le moment." />
        ) : (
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
                {commissions.map((commission) => (
                  <tr key={`${commission.sellerUserId}-${commission.commissionMonth}`}>
                    <td className="py-3 pr-4 capitalize">
                      {formatMonth(commission.commissionMonth)}
                    </td>
                    <td className="py-3 pr-4">
                      {formatEuro(commission.totalSales)}
                    </td>
                    <td className="py-3 pr-4">{commission.totalOrders}</td>
                    <td className="py-3 pr-4 font-semibold">
                      {formatEuro(commission.totalCommission)}
                    </td>
                    <td className="py-3 pr-4">
                      <span
                        className={`px-2 py-1 rounded-full text-xs font-semibold ${
                          statusStyles[commission.status]
                        }`}
                      >
                        {statusLabels[commission.status] ?? commission.status}
                      </span>
                    </td>
                    <td className="py-3">
                      {commission.paidAt
                        ? new Date(commission.paidAt).toLocaleDateString("fr-FR")
                        : "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}
