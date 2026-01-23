"use client";

import EmptyState from "../../components/EmptyState";
import { useRouter } from "next/navigation";
import {
  STATUS_COLORS,
  formatStatus,
  normalizeOrdersBuckets,
  totalFromCounts,
} from "../../utils/utilsStats";
import { getOrdersStats } from "./orders.selectors";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

type Bucket = {
  label: string;
  counts: Record<string, number>;
};

type Props = {
  buckets: Bucket[];
  period: "day" | "month" | "year" | "all";
};

export default function OrdersStatsTab({ buckets, period }: Props) {
  const router = useRouter();
  const normalizedBuckets = normalizeOrdersBuckets(buckets, period);
  const periodLabel = {
    day: "la journée",
    month: "le mois",
    year: "l'année",
    all: "toute la période",
  }[period];

  if (normalizedBuckets.length === 0) {
    return (
      <EmptyState message="Aucune commande à afficher pour cette période." />
    );
  }

  const { allStatusKeys, maxBucketTotal, totalOrders, totalsByStatus } =
    getOrdersStats(normalizedBuckets);
  const chartData = normalizedBuckets.map((bucket) => ({
    label: bucket.label,
    total: totalFromCounts(bucket.counts),
    completed: bucket.counts.completed ?? 0,
    returned: bucket.counts.returned ?? 0,
    ...bucket.counts,
  }));
  const formatEvolutionLabel = (name: string) => {
    if (name === "created") return "Créées";
    if (name === "completed") return "Terminées";
    if (name === "returned") return "Retournées";
    return formatStatus(name);
  };

  const handleStatusClick = (status: string) => {
    const params = new URLSearchParams();
    params.set("status", status);
    router.push(`/orders?${params.toString()}`);
  };

  return (
    <div className="space-y-6">
      <div className="bg-white border border-neutral-200 rounded-xl p-4 shadow-sm space-y-4">
        <div>
          <p className="text-sm text-neutral-500">Total des commandes</p>
          <p className="text-2xl font-semibold text-neutral-800">
            {totalOrders}
          </p>
          <p className="text-sm text-neutral-500">
            Somme totale de toutes vos commandes sur la période.
          </p>
        </div>

        {allStatusKeys.length > 0 && (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {allStatusKeys.map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => handleStatusClick(status)}
                className="rounded-lg border border-neutral-200 bg-neutral-50 p-3 text-left transition hover:border-neutral-300 hover:bg-neutral-100 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 cursor-pointer"
              >
                <div className="flex items-center gap-2 text-sm text-neutral-600">
                  <span
                    className="w-2.5 h-2.5 rounded-full"
                    style={{
                      backgroundColor:
                        STATUS_COLORS[status.toLowerCase()] ?? "#9ca3af",
                    }}
                  />
                  <span>{formatStatus(status)}</span>
                </div>
                <p className="text-lg font-semibold text-neutral-800">
                  {totalsByStatus[status] ?? 0}
                </p>
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="bg-white border border-neutral-200 rounded-xl p-4 shadow-sm space-y-4">
        <div>
          <p className="text-sm font-semibold text-neutral-900">
            Évolution des commandes
          </p>
          <p className="text-sm text-neutral-500">
            Suivi des commandes créées, terminées et retournées sur {periodLabel}.
          </p>
        </div>

        <div className="w-full h-64">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={chartData}
              margin={{ top: 8, right: 16, left: 0, bottom: 8 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="label" tick={{ fontSize: 12 }} />
              <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
              <Tooltip
                formatter={(value, name) => [
                  typeof value === "number" ? value : Number(value) || 0,
                  formatEvolutionLabel(String(name)),
                ]}
                labelClassName="text-sm font-semibold"
              />
              <Line
                type="monotone"
                dataKey="total"
                name="created"
                stroke="#2563eb"
                strokeWidth={2.5}
                dot={{ r: 4 }}
              />
              <Line
                type="monotone"
                dataKey="completed"
                name="completed"
                stroke={STATUS_COLORS.completed ?? "#7c1d2d"}
                strokeWidth={2.5}
                dot={{ r: 4 }}
              />
              <Line
                type="monotone"
                dataKey="returned"
                name="returned"
                stroke={STATUS_COLORS.returned ?? "#f59e0b"}
                strokeWidth={2.5}
                dot={{ r: 4 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="bg-white border border-neutral-200 rounded-xl p-4 shadow-sm space-y-4">
        {/* LEGEND + TOTAL */}
        <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
          <div className="flex flex-wrap gap-4">
            {allStatusKeys.map((status) => (
              <div key={status} className="flex items-center gap-2">
                <span
                  className="w-3 h-3 rounded-sm"
                  style={{ backgroundColor: STATUS_COLORS[status] ?? "#9ca3af" }}
                />
                <span className="text-neutral-700">{formatStatus(status)}</span>
                <span className="text-neutral-500">
                  ({totalsByStatus[status] ?? 0})
                </span>
              </div>
            ))}
          </div>

          <div className="px-3 py-1 rounded-md bg-blue-50 border border-blue-100 text-blue-700 font-semibold">
            Total commandes : {totalOrders}
          </div>
        </div>

        {/* STACKED BARS */}
        <div className="w-full h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={chartData}
              margin={{ top: 8, right: 16, left: 0, bottom: 8 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="label" tick={{ fontSize: 12 }} />
              <YAxis
                allowDecimals={false}
                domain={[0, Math.max(maxBucketTotal, 1)]}
                tick={{ fontSize: 12 }}
              />
              <Tooltip
                formatter={(value, name) => [
                  typeof value === "number" ? value : Number(value) || 0,
                  formatStatus(String(name)),
                ]}
                labelClassName="text-sm font-semibold"
              />
              {allStatusKeys.map((status) => {
                const normalizedStatus = status.toLowerCase();

                return (
                  <Bar
                    key={status}
                    dataKey={status}
                    stackId="orders"
                    fill={STATUS_COLORS[normalizedStatus] ?? "#9ca3af"}
                    radius={[4, 4, 0, 0]}
                  />
                );
              })}
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
