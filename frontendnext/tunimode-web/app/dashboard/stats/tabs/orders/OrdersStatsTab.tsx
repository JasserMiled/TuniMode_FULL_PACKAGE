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
};

export default function OrdersStatsTab({
  buckets,
  allTimeBuckets,
  period,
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
      <OrdersStatsSummary
        allTimeTotalOrders={allTimeTotalOrders}
        allTimeStatusKeys={allTimeStatusKeys}
        allTimeTotalsByStatus={allTimeTotalsByStatus}
        onStatusClick={handleStatusClick}
      />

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
