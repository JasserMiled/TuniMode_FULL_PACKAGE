"use client";

import EmptyState from "../../components/EmptyState";
import { useMemo } from "react";
import { useRouter } from "next/navigation";
import { STATUS_COLORS } from "../../utils/utilsStats";
import OrdersEvolutionChart from "./orders-stats/components/OrdersEvolutionChart";
import OrdersStackedBars from "./orders-stats/components/OrdersStackedBars";
import OrdersStatsSummary from "./orders-stats/components/OrdersStatsSummary";
import { getDisplayBuckets, getStatusKeys } from "./orders-stats/domain/buckets";
import {
  formatEvolutionLabel,
  getChartData,
} from "./orders-stats/domain/chartData";
import { getPeriodLabel, getViewLabel } from "./orders-stats/domain/dateUtils";
import { OrdersBucket, OrdersPeriod } from "./orders-stats/domain/types";
import { useOrdersStats } from "./orders-stats/hooks/useOrdersStats";
import { usePeriodCursor } from "./orders-stats/hooks/usePeriodCursor";

type Props = {
  buckets: OrdersBucket[];
  allTimeBuckets: OrdersBucket[];
  period: OrdersPeriod;
  onPeriodChange: (period: OrdersPeriod) => void;
};

export default function OrdersStatsTab({
  buckets,
  allTimeBuckets,
  period,
  onPeriodChange,
}: Props) {
  const router = useRouter();
  const { cursorDate, handleCarouselMove } = usePeriodCursor(period);

  const statusKeys = useMemo(() => getStatusKeys(buckets), [buckets]);

  const displayBuckets = useMemo(
    () => getDisplayBuckets(buckets, period, cursorDate, statusKeys),
    [buckets, period, cursorDate, statusKeys]
  );

  const viewLabel = useMemo(
    () => getViewLabel(period, cursorDate),
    [period, cursorDate]
  );
  const periodLabel = useMemo(
    () => getPeriodLabel(period, viewLabel),
    [period, viewLabel]
  );
  const chartData = useMemo(() => getChartData(displayBuckets), [displayBuckets]);

  const {
    allStatusKeys,
    maxBucketTotal,
    totalOrders,
    totalsByStatus,
    allTimeStatusKeys,
    allTimeTotalOrders,
    allTimeTotalsByStatus,
  } = useOrdersStats({ buckets, allTimeBuckets, displayBuckets });

  const handleStatusClick = (status: string) => {
    const params = new URLSearchParams();
    params.set("status", status);
    router.push(`/orders?${params.toString()}`);
  };

  return (
  <div className="space-y-6">
    {/* SUMMARY */}
    <OrdersStatsSummary
      allTimeTotalOrders={allTimeTotalOrders}
      allTimeStatusKeys={allTimeStatusKeys}
      allTimeTotalsByStatus={allTimeTotalsByStatus}
      onStatusClick={handleStatusClick}
    />

    {/* PERIOD SELECTOR BETWEEN SUMMARY AND CHART */}


<div className="flex flex-col items-center gap-3 text-sm lg:flex-row lg:items-center lg:justify-end">
  {/* LIGNE 1 : PÉRIODE */}
  <div className="flex flex-wrap items-center gap-2">

    {(["day", "month", "year"] as OrdersPeriod[]).map((p) => (
      <button
        key={p}
        onClick={() => onPeriodChange(p)}
        className={`px-3 py-1 rounded-md border ${
          period === p
            ? "bg-blue-50 border-blue-500 text-blue-700"
            : "bg-white border-neutral-200"
        }`}
      >
        {p === "day" && "Par jour"}
        {p === "month" && "Par mois"}
        {p === "year" && "Par année"}
      </button>
    ))}
  </div>

  {/* LIGNE 2 : NAVIGATION */}
  <div className="flex items-center gap-2 lg:ml-3">
    <button
      onClick={() => handleCarouselMove(-1)}
      className="h-8 w-8 flex items-center justify-center rounded-md border border-neutral-200 bg-white text-neutral-600 hover:bg-neutral-100"
    >
      ◀
    </button>

    <span className="px-3 py-1 text-sm font-medium text-neutral-800 capitalize">
      {viewLabel}
    </span>

    <button
      onClick={() => handleCarouselMove(1)}
      className="h-8 w-8 flex items-center justify-center rounded-md border border-neutral-200 bg-white text-neutral-600 hover:bg-neutral-100"
    >
      ▶
    </button>
  </div>
</div>




    {/* CHARTS */}
    {displayBuckets.length === 0 ? (
      <EmptyState message="Aucune commande à afficher pour cette période." />
    ) : (
      <>
        <OrdersEvolutionChart
          chartData={chartData}
          period={period}
          periodLabel={periodLabel}
          viewLabel={viewLabel}
          onMove={handleCarouselMove}
          formatEvolutionLabel={formatEvolutionLabel}
          statusColors={STATUS_COLORS}
        />

        <OrdersStackedBars
          chartData={chartData}
          period={period}
          viewLabel={viewLabel}
          allStatusKeys={allStatusKeys}
          totalsByStatus={totalsByStatus}
          maxBucketTotal={maxBucketTotal}
          totalOrders={totalOrders}
          onMove={handleCarouselMove}
        />
      </>
    )}
  </div>
);

}
