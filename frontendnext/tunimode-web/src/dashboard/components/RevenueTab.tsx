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
import { formatCurrency } from "../utils/formatters";

type RevenueTabProps = {
  data: DashboardStats["revenue"];
  period: DashboardPeriod;
  referenceDate: Date;
  periodOptions: { key: DashboardPeriod; label: string }[];
  onPeriodChange: (period: DashboardPeriod) => void;
  onNavigate: (direction: "previous" | "next") => void;
};

export default function RevenueTab({
  data,
  period,
  referenceDate,
  periodOptions,
  onPeriodChange,
  onNavigate,
}: RevenueTabProps) {
  const summary = data.allTime ?? data;
  const chartData = data.buckets.map((bucket) => ({
    label: bucket.label,
    total: bucket.total,
  }));

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold">Revenus</h2>
          <p className="text-sm text-neutral-500">
            Suivi du chiffre d&apos;affaires généré.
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
          <p className="text-sm text-neutral-500">Revenu total</p>
          <p className="text-2xl font-semibold text-neutral-800">
            {formatCurrency(summary.total)}
          </p>
          <p className="text-sm text-neutral-500">
            Total des revenus enregistrés depuis le lancement.
          </p>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <StatCard
            label="Revenu cumulé"
            value={formatCurrency(summary.total)}
            description="Somme de toutes les commandes"
          />
          <StatCard
            label="Commandes terminées"
            value={formatCurrency(summary.completedTotal)}
            description="Somme totale des commandes complétées"
          />
          <StatCard
            label="Commandes retournées"
            value={formatCurrency(summary.returnedTotal)}
            description="Somme totale des commandes retournées"
          />
          <StatCard
            label="Protection vendeur"
            value={formatCurrency(summary.sellerProtectionFeeTotal)}
            description="Total des frais de protection vendeur"
          />
          <StatCard
            label="Frais plateforme"
            value={formatCurrency(summary.platformFeeTotal)}
            description="Total des frais de plateforme"
          />
          <StatCard
            label="Livraison payée"
            value={formatCurrency(summary.deliveryPaidTotal)}
            description="Total payé par les clients pour la livraison"
          />
          <StatCard
            label="Période active"
            value={periodOptions.find((option) => option.key === period)?.label ?? ""}
            description="Filtre appliqué"
          />
        </div>
      </div>

      <div className="bg-white border border-neutral-200 rounded-xl p-4 shadow-sm space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h3 className="text-lg font-semibold">Évolution des revenus</h3>
            <p className="text-sm text-neutral-500">
              Courbe des revenus sur la période.
            </p>
          </div>
          <TimeCarouselControls
            period={period}
            referenceDate={referenceDate}
            onNavigate={onNavigate}
          />
        </div>

        {chartData.length === 0 ? (
          <DashboardEmptyState message="Aucun revenu à afficher pour cette période." />
        ) : (
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={chartData}
                margin={{ top: 8, right: 16, left: 0, bottom: 8 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="label" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip
                  formatter={(value) =>
                    formatCurrency(typeof value === "number" ? value : Number(value))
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
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </section>
  );
}
