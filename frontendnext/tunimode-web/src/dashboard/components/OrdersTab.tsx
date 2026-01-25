"use client";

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

import DashboardEmptyState from "./DashboardEmptyState";
import PeriodFilter from "./PeriodFilter";
import StatCard from "./StatCard";
import TimeCarouselControls from "./TimeCarouselControls";
import { DashboardPeriod, DashboardStats } from "../services/dashboardTypes";
import { formatNumber } from "../utils/formatters";

const STATUS_COLORS: Record<string, string> = {
  pending: "#f59e0b",
  completed: "#22c55e",
  cancelled: "#ef4444",
  refunded: "#8b5cf6",
  shipped: "#0ea5e9",
  processing: "#6366f1",
};

const formatStatusLabel = (status: string) =>
  status
    .replace(/_/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());

const getBucketCount = (
  counts: Record<string, number>,
  candidates: string[]
) => {
  for (const candidate of candidates) {
    if (candidate in counts) {
      return counts[candidate] ?? 0;
    }
  }
  return 0;
};

type OrdersTabProps = {
  data: DashboardStats["orders"];
  period: DashboardPeriod;
  referenceDate: Date;
  periodOptions: { key: DashboardPeriod; label: string }[];
  onPeriodChange: (period: DashboardPeriod) => void;
  onNavigate: (direction: "previous" | "next") => void;
};

export default function OrdersTab({
  data,
  period,
  referenceDate,
  periodOptions,
  onPeriodChange,
  onNavigate,
}: OrdersTabProps) {
  const summary = data.allTime ?? data;
  const statusKeys = Object.keys(summary.byStatus ?? {});

  const chartData = data.buckets.map((bucket) => ({
    label: bucket.label,
    total: bucket.total,
    ...bucket.counts,
  }));

  const evolutionData = data.buckets.map((bucket) => {
    const counts = bucket.counts ?? {};

    return {
      label: bucket.label,
      total: bucket.total,
      completed: getBucketCount(counts, ["completed", "delivered"]),
      returned: getBucketCount(counts, ["returned", "refunded"]),
    };
  });

  const maxTotal = Math.max(0, ...data.buckets.map((bucket) => bucket.total));

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold">Commandes</h2>
          <p className="text-sm text-neutral-500">
            Répartition des commandes par statut.
          </p>
        </div>
        <PeriodFilter
          period={period}
          options={periodOptions}
          onChange={onPeriodChange}
        />
      </div>

      <div className="bg-white border border-neutral-200 rounded-xl p-4 shadow-sm space-y-4">
        <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
          <div>
            <p className="text-sm text-neutral-500">Total des commandes</p>
            <p className="text-2xl font-semibold text-neutral-800">
              {formatNumber(summary.total)}
            </p>
            <p className="text-sm text-neutral-500">
              Toutes les commandes enregistrées depuis le lancement.
            </p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <StatCard
              label="Commandes en livraison"
              value={formatNumber(summary.delivery)}
              description="Livraison"
            />
            <StatCard
              label="Commandes en retrait"
              value={formatNumber(summary.pickup)}
              description="Retrait sur place"
            />
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {statusKeys.length === 0 && (
            <StatCard
              label="Aucun statut"
              value={formatNumber(0)}
              description="Pas de commande sur cette période"
            />
          )}
          {statusKeys.map((status) => (
            <div
              key={status}
              className="rounded-lg border border-neutral-200 bg-neutral-50 p-3"
            >
              <div className="flex items-center gap-2 text-sm text-neutral-600">
                <span
                  className="w-2.5 h-2.5 rounded-full"
                  style={{
                    backgroundColor:
                      STATUS_COLORS[status.toLowerCase()] ?? "#9ca3af",
                  }}
                />
                <span>{formatStatusLabel(status)}</span>
              </div>
              <p className="text-lg font-semibold text-neutral-800">
                {formatNumber(summary.byStatus?.[status] ?? 0)}
              </p>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white border border-neutral-200 rounded-xl p-4 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-lg font-semibold">Répartition par statut</h3>
          <TimeCarouselControls
            period={period}
            referenceDate={referenceDate}
            onNavigate={onNavigate}
          />
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
          <div className="flex flex-wrap gap-4">
            {statusKeys.map((status) => (
              <div key={status} className="flex items-center gap-2">
                <span
                  className="w-3 h-3 rounded-sm"
                  style={{
                    backgroundColor:
                      STATUS_COLORS[status.toLowerCase()] ?? "#9ca3af",
                  }}
                />
                <span className="text-neutral-700">
                  {formatStatusLabel(status)}
                </span>
                <span className="text-neutral-500">
                  ({formatNumber(summary.byStatus?.[status] ?? 0)})
                </span>
              </div>
            ))}
          </div>
          <div className="px-3 py-1 rounded-md bg-blue-50 border border-blue-100 text-blue-700 font-semibold">
            Total : {formatNumber(summary.total)}
          </div>
        </div>

        {chartData.length === 0 ? (
          <DashboardEmptyState message="Aucune commande à afficher pour cette période." />
        ) : (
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
                  domain={[0, Math.max(maxTotal, 1)]}
                  tick={{ fontSize: 12 }}
                />
                <Tooltip
                  formatter={(value, name) => [
                    formatNumber(typeof value === "number" ? value : Number(value)),
                    formatStatusLabel(String(name)),
                  ]}
                  labelClassName="text-sm font-semibold"
                />
                {statusKeys.map((status) => (
                  <Bar
                    key={status}
                    dataKey={status}
                    stackId="orders"
                    fill={STATUS_COLORS[status.toLowerCase()] ?? "#9ca3af"}
                    radius={[4, 4, 0, 0]}
                  />
                ))}
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      <div className="bg-white border border-neutral-200 rounded-xl p-4 shadow-sm space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h3 className="text-lg font-semibold">Évolution des commandes</h3>
            <p className="text-sm text-neutral-500">
              Suivi des commandes créées, terminées et retournées sur la période.
            </p>
          </div>
          <TimeCarouselControls
            period={period}
            referenceDate={referenceDate}
            onNavigate={onNavigate}
          />
        </div>

        {evolutionData.length === 0 ? (
          <DashboardEmptyState message="Aucune commande à afficher pour cette période." />
        ) : (
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={evolutionData}
                margin={{ top: 8, right: 16, left: 0, bottom: 8 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="label" tick={{ fontSize: 12 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                <Tooltip
                  formatter={(value, name) => [
                    formatNumber(typeof value === "number" ? value : Number(value)),
                    formatStatusLabel(String(name)),
                  ]}
                  labelClassName="text-sm font-semibold"
                />
                <Line
                  type="monotone"
                  dataKey="total"
                  stroke="#2563eb"
                  strokeWidth={3}
                  dot={{ r: 4 }}
                />
                <Line
                  type="monotone"
                  dataKey="completed"
                  stroke="#22c55e"
                  strokeWidth={3}
                  dot={{ r: 4 }}
                />
                <Line
                  type="monotone"
                  dataKey="returned"
                  stroke="#8b5cf6"
                  strokeWidth={3}
                  dot={{ r: 4 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </section>
  );
}
