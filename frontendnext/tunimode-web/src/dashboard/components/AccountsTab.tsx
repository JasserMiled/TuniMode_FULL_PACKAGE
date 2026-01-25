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

type AccountsTabProps = {
  data: DashboardStats["accounts"];
  period: DashboardPeriod;
  referenceDate: Date;
  periodOptions: { key: DashboardPeriod; label: string }[];
  onPeriodChange: (period: DashboardPeriod) => void;
  onNavigate: (direction: "previous" | "next") => void;
};

export default function AccountsTab({
  data,
  period,
  referenceDate,
  periodOptions,
  onPeriodChange,
  onNavigate,
}: AccountsTabProps) {
  const summary = data.allTime ?? data;
  const chartData = data.buckets.map((bucket) => ({
    label: bucket.label,
    total: bucket.total,
    sellers: bucket.sellers,
    buyers: bucket.buyers,
    admins: bucket.admins,
    support: bucket.support,
  }));

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold">Comptes</h2>
          <p className="text-sm text-neutral-500">
            Suivi des créations de comptes vendeurs et acheteurs.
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
          <p className="text-sm text-neutral-500">Total des comptes</p>
          <p className="text-2xl font-semibold text-neutral-800">
            {formatNumber(summary.total)}
          </p>
          <p className="text-sm text-neutral-500">
            Ensemble des comptes créés depuis le lancement.
          </p>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <StatCard
            label="Vendeurs"
            value={formatNumber(summary.sellers)}
            description="Comptes vendeurs"
          />
          <StatCard
            label="Acheteurs"
            value={formatNumber(summary.buyers)}
            description="Comptes acheteurs"
          />
          <StatCard
            label="Admins"
            value={formatNumber(summary.admins)}
            description="Comptes administrateurs"
          />
          <StatCard
            label="Support"
            value={formatNumber(summary.support)}
            description="Comptes support"
          />
          <StatCard
            label="Total"
            value={formatNumber(summary.total)}
            description="Comptes cumulés"
          />
        </div>
      </div>

      <div className="bg-white border border-neutral-200 rounded-xl p-4 shadow-sm space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h3 className="text-lg font-semibold">Évolution des comptes</h3>
            <p className="text-sm text-neutral-500">
              Créations de comptes sur la période.
            </p>
          </div>
          <TimeCarouselControls
            period={period}
            referenceDate={referenceDate}
            onNavigate={onNavigate}
          />
        </div>

        {chartData.length === 0 ? (
          <DashboardEmptyState message="Aucune création de compte à afficher." />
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
                  formatter={(value, name) => [
                    formatNumber(typeof value === "number" ? value : Number(value)),
                    String(name),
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
                  dataKey="sellers"
                  stroke="#22c55e"
                  strokeWidth={2}
                  dot={{ r: 3 }}
                />
                <Line
                  type="monotone"
                  dataKey="buyers"
                  stroke="#f97316"
                  strokeWidth={2}
                  dot={{ r: 3 }}
                />
                <Line
                  type="monotone"
                  dataKey="admins"
                  stroke="#8b5cf6"
                  strokeWidth={2}
                  dot={{ r: 3 }}
                />
                <Line
                  type="monotone"
                  dataKey="support"
                  stroke="#14b8a6"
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
