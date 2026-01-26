"use client";

import OrdersBarChart from "../orders/components/OrdersBarChart";
import OrdersEvolutionChart from "../orders/components/OrdersEvolutionChart";
import OrdersStatsSummary from "../orders/components/OrdersStatsSummary";
import OrdersStatusGrid from "../orders/components/OrdersStatusGrid";
import {
  buildChartData,
  buildEvolutionData,
  buildStatusItems,
  getMaxTotal,
} from "../orders/domain/ordersDomain";
import PeriodFilter from "./PeriodFilter";
import { DashboardPeriod, DashboardStats } from "../services/dashboardTypes";

type OrdersTabProps = {
  data: DashboardStats["orders"];
  period: DashboardPeriod;
  periodOptions: { key: DashboardPeriod; label: string }[];
  onPeriodChange: (period: DashboardPeriod) => void;
};

export default function OrdersTab({
  data,
  period,
  periodOptions,
  onPeriodChange,
}: OrdersTabProps) {
  const statusItems = buildStatusItems(data.byStatus ?? {});
  const chartData = buildChartData(data.buckets);
  const evolutionData = buildEvolutionData(data.buckets);
  const maxTotal = getMaxTotal(data.buckets);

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
        <OrdersStatsSummary
          total={data.total}
          delivery={data.delivery}
          pickup={data.pickup}
        />
        <OrdersStatusGrid statusItems={statusItems} />
      </div>

      <OrdersBarChart
        statusItems={statusItems}
        chartData={chartData}
        maxTotal={maxTotal}
        total={data.total}
      />

      <OrdersEvolutionChart evolutionData={evolutionData} />
    </section>
  );
}
