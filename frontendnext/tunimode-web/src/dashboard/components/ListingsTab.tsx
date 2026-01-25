"use client";

import {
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

type ListingsTabProps = {
  data: DashboardStats["listings"];
  period: DashboardPeriod;
  referenceDate: Date;
  periodOptions: { key: DashboardPeriod; label: string }[];
  onPeriodChange: (period: DashboardPeriod) => void;
  onNavigate: (direction: "previous" | "next") => void;
};

export default function ListingsTab({
  data,
  period,
  referenceDate,
  periodOptions,
  onPeriodChange,
  onNavigate,
}: ListingsTabProps) {
  const summary = data.allTime ?? data;
  const chartData = data.buckets.map((bucket) => ({
    label: bucket.label,
    total: bucket.total,
    active: bucket.active,
    deleted: bucket.deleted,
  }));

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold">Annonces</h2>
          <p className="text-sm text-neutral-500">
            Suivi des annonces publiées et supprimées.
          </p>
        </div>
        <PeriodFilter
          period={period}
          options={periodOptions}
          onChange={onPeriodChange}
        />
      </div>

      <div className="bg-white border border-neutral-200 rounded-xl p-4 shadow-sm space-y-4">
        <div>
          <p className="text-sm text-neutral-500">Total des annonces</p>
          <p className="text-2xl font-semibold text-neutral-800">
            {formatNumber(summary.total)}
          </p>
          <p className="text-sm text-neutral-500">
            Inventaire global des annonces depuis le lancement.
          </p>
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          <StatCard
            label="Actives"
            value={formatNumber(summary.active)}
            description="Annonces visibles"
          />
          <StatCard
            label="Supprimées"
            value={formatNumber(summary.deleted)}
            description="Annonces retirées"
          />
          <StatCard
            label="Total"
            value={formatNumber(summary.total)}
            description="Annonces cumulées"
          />
        </div>
      </div>

      <div className="bg-white border border-neutral-200 rounded-xl p-4 shadow-sm space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h3 className="text-lg font-semibold">Évolution des annonces</h3>
            <p className="text-sm text-neutral-500">
              Variation des annonces dans le temps.
            </p>
          </div>
          <TimeCarouselControls
            period={period}
            referenceDate={referenceDate}
            onNavigate={onNavigate}
          />
        </div>

        {chartData.length === 0 ? (
          <DashboardEmptyState message="Aucune donnée à afficher pour cette période." />
        ) : (
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={chartData}
                margin={{ top: 8, right: 16, left: 0, bottom: 8 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="label" tick={{ fontSize: 12 }} />
                <YAxis
                  allowDecimals={false}
                  tick={{ fontSize: 12 }}
                  tickFormatter={(value) => formatNumber(Number(value))}
                />
                <Tooltip
                  formatter={(value) =>
                    formatNumber(typeof value === "number" ? value : Number(value))
                  }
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
                  dataKey="active"
                  stroke="#22c55e"
                  strokeWidth={2}
                  dot={{ r: 3 }}
                />
                <Line
                  type="monotone"
                  dataKey="deleted"
                  stroke="#ef4444"
                  strokeWidth={2}
                  dot={{ r: 3 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </section>
  );
}
