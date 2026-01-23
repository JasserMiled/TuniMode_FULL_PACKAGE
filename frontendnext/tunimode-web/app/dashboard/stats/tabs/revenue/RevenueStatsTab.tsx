"use client";

import EmptyState from "../../components/EmptyState";
import { formatCurrency, normalizeRevenueBuckets } from "../../utils/utilsStats";
import {
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

type RevenueBucket = {
  label: string;
  total: number;
};

type RevenueByListing = {
  listingId: number | null;
  title: string;
  total: number;
};

type Props = {
  total: number;
  confirmedGross: number;
  confirmedNet: number;
  buckets: RevenueBucket[];
  byListing: RevenueByListing[];
  period: "day" | "month" | "year" | "all";
};

const COLORS = [
  "#2563eb",
  "#0ea5e9",
  "#14b8a6",
  "#22c55e",
  "#f97316",
  "#f59e0b",
  "#f43f5e",
  "#a855f7",
  "#64748b",
];

export default function RevenueStatsTab({
  total,
  confirmedGross,
  confirmedNet,
  buckets,
  byListing,
  period,
}: Props) {
  const periodLabel = {
    day: "la journée",
    month: "le mois",
    year: "l'année",
    all: "toute la période",
  }[period];
  const totalByListing = byListing.reduce((acc, item) => acc + item.total, 0);
  const normalizedBuckets = normalizeRevenueBuckets(buckets, period);
  const revenueSeries = normalizedBuckets.map((bucket) => ({
    label: bucket.label,
    total: bucket.total,
  }));
  const pieData = byListing.map((item) => ({
    name: item.title,
    total: item.total,
    listingId: item.listingId,
  }));

  return (
    <div className="space-y-6">
      <div className="bg-white border border-neutral-200 rounded-xl p-4 shadow-sm space-y-4">
        <div>
          <p className="text-sm text-neutral-500">Revenus totaux</p>
          <p className="text-2xl font-semibold text-neutral-800">
            {formatCurrency(total)}
          </p>
          <p className="text-sm text-neutral-500">
            Somme totale de toutes vos commandes.
          </p>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-lg border border-neutral-200 bg-neutral-50 p-3">
            <p className="text-sm text-neutral-500">Revenu confirmé brut</p>
            <p className="text-lg font-semibold text-neutral-800">
              {formatCurrency(confirmedGross)}
            </p>
            <p className="text-xs text-neutral-500">
              Total des commandes terminées.
            </p>
          </div>
          <div className="rounded-lg border border-neutral-200 bg-neutral-50 p-3">
            <p className="text-sm text-neutral-500">Revenu confirmé net</p>
            <p className="text-lg font-semibold text-neutral-800">
              {formatCurrency(confirmedNet)}
            </p>
            <p className="text-xs text-neutral-500">
              Commandes terminées moins les frais de livraison.
            </p>
          </div>
        </div>
      </div>

      <div className="bg-white border border-neutral-200 rounded-xl p-4 shadow-sm space-y-4">
        <div>
          <h3 className="text-lg font-semibold">Évolution des revenus</h3>
          <p className="text-sm text-neutral-500">
            Suivi des revenus sur {periodLabel}.
          </p>
        </div>

        {normalizedBuckets.length === 0 ? (
          <EmptyState message="Aucun revenu à afficher pour cette période." />
        ) : (
          <div className="space-y-3">
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={revenueSeries} margin={{ top: 8, right: 16, left: 0, bottom: 8 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis dataKey="label" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} tickFormatter={(value) => `${value}`} />
                  <Tooltip
                    formatter={(value) =>
                      formatCurrency(typeof value === "number" ? value : Number(value ?? 0))
                    }
                    labelClassName="text-sm font-semibold"
                  />
                  <Line
                    type="monotone"
                    dataKey="total"
                    stroke="#2563eb"
                    strokeWidth={3}
                    dot={{ r: 4 }}
                    activeDot={{ r: 6 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}
      </div>

      <div className="bg-white border border-neutral-200 rounded-xl p-4 shadow-sm space-y-4">
        <div>
          <h3 className="text-lg font-semibold">Répartition par article</h3>
          <p className="text-sm text-neutral-500">
            Part des revenus générés par chaque annonce.
          </p>
        </div>

        {byListing.length === 0 || totalByListing === 0 ? (
          <EmptyState message="Aucune répartition disponible pour le moment." />
        ) : (
          <div className="flex flex-col lg:flex-row gap-6 items-center">
            <div className="w-64 h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    dataKey="total"
                    nameKey="name"
                    innerRadius={50}
                    outerRadius={90}
                    paddingAngle={2}
                  >
                    {pieData.map((entry, index) => (
                      <Cell
                        key={entry.listingId ?? `${entry.name}-${index}`}
                        fill={COLORS[index % COLORS.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value) =>
                      formatCurrency(typeof value === "number" ? value : Number(value ?? 0))
                    }
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="flex-1 grid gap-3 text-sm">
              {byListing.map((item, index) => (
                <div
                  key={item.listingId ?? `${item.title}-${index}`}
                  className="flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-2">
                    <span
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: COLORS[index % COLORS.length] }}
                    />
                    <span className="text-neutral-700 line-clamp-1">{item.title}</span>
                  </div>
                  <span className="font-semibold text-neutral-800">
                    {formatCurrency(item.total)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
