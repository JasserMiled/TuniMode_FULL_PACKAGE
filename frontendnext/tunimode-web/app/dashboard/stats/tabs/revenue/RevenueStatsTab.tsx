"use client";

import EmptyState from "../../components/EmptyState";
import { formatCurrency } from "../../utils/utilsStats";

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
  buckets: RevenueBucket[];
  byListing: RevenueByListing[];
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

const getChartWidth = (length: number) => Math.max(length * 90, 420);

export default function RevenueStatsTab({ total, buckets, byListing }: Props) {
  const maxTotal = Math.max(...buckets.map((bucket) => bucket.total), 0);
  const chartWidth = getChartWidth(buckets.length);
  const chartHeight = 200;
  const padding = 24;

  const points = buckets.map((bucket, index) => {
    const xStep = buckets.length > 1 ? (chartWidth - padding * 2) / (buckets.length - 1) : 0;
    const x =
      buckets.length > 1
        ? padding + xStep * index
        : (chartWidth - padding * 2) / 2 + padding;
    const ratio = maxTotal > 0 ? bucket.total / maxTotal : 0;
    const y = padding + (chartHeight - padding * 2) * (1 - ratio);
    return { x, y, label: bucket.label, total: bucket.total };
  });

  const polylinePoints = points.map((point) => `${point.x},${point.y}`).join(" ");

  const totalByListing = byListing.reduce((acc, item) => acc + item.total, 0);
  const radius = 64;
  const circumference = 2 * Math.PI * radius;
  let dashOffset = 0;

  return (
    <div className="space-y-6">
      <div className="bg-white border border-neutral-200 rounded-xl p-4 shadow-sm space-y-2">
        <p className="text-sm text-neutral-500">Revenus totaux</p>
        <p className="text-2xl font-semibold text-neutral-800">
          {formatCurrency(total)}
        </p>
        <p className="text-sm text-neutral-500">
          Somme totale de toutes vos commandes.
        </p>
      </div>

      <div className="bg-white border border-neutral-200 rounded-xl p-4 shadow-sm space-y-4">
        <div>
          <h3 className="text-lg font-semibold">Évolution des revenus</h3>
          <p className="text-sm text-neutral-500">
            Suivi des revenus sur la période sélectionnée.
          </p>
        </div>

        {buckets.length === 0 ? (
          <EmptyState message="Aucun revenu à afficher pour cette période." />
        ) : (
          <div className="space-y-3">
            <div className="overflow-x-auto">
              <svg
                width={chartWidth}
                height={chartHeight}
                viewBox={`0 0 ${chartWidth} ${chartHeight}`}
                className="block"
                role="img"
                aria-label="Graphique des revenus"
              >
                <line
                  x1={padding}
                  y1={chartHeight - padding}
                  x2={chartWidth - padding}
                  y2={chartHeight - padding}
                  stroke="#e5e7eb"
                  strokeWidth="2"
                />
                <polyline
                  fill="none"
                  stroke="#2563eb"
                  strokeWidth="3"
                  strokeLinejoin="round"
                  strokeLinecap="round"
                  points={polylinePoints}
                />
                {points.map((point, index) => (
                  <circle
                    key={points[index]?.label ?? index}
                    cx={point.x}
                    cy={point.y}
                    r="4"
                    fill="#2563eb"
                  />
                ))}
              </svg>
            </div>

            <div
              className="grid gap-2 text-xs text-neutral-600"
              style={{ gridTemplateColumns: `repeat(${buckets.length}, minmax(80px, 1fr))` }}
            >
              {buckets.map((bucket) => (
                <div key={bucket.label} className="text-center">
                  <p className="font-semibold text-neutral-800">
                    {formatCurrency(bucket.total)}
                  </p>
                  <p>{bucket.label}</p>
                </div>
              ))}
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
            <svg width="180" height="180" viewBox="0 0 180 180">
              <circle
                cx="90"
                cy="90"
                r={radius}
                fill="none"
                stroke="#e5e7eb"
                strokeWidth="24"
              />
              {byListing.map((item, index) => {
                const fraction = item.total / totalByListing;
                const segment = fraction * circumference;
                const offset = dashOffset;
                dashOffset += segment;
                return (
                  <circle
                    key={item.listingId ?? `${item.title}-${index}`}
                    cx="90"
                    cy="90"
                    r={radius}
                    fill="none"
                    stroke={COLORS[index % COLORS.length]}
                    strokeWidth="24"
                    strokeDasharray={`${segment} ${circumference - segment}`}
                    strokeDashoffset={-offset}
                    strokeLinecap="round"
                  />
                );
              })}
            </svg>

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
