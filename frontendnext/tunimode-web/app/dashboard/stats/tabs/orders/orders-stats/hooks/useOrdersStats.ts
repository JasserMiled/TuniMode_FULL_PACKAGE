import { useMemo } from "react";
import { normalizeOrdersBuckets } from "../../../../utils/utilsStats";
import { getOrdersStats } from "../../orders.selectors";
import { OrdersBucket } from "../domain/types";

type Params = {
  buckets: OrdersBucket[];
  allTimeBuckets: OrdersBucket[];
  displayBuckets: OrdersBucket[];
};

const EMPTY_STATS = {
  allStatusKeys: [] as string[],
  maxBucketTotal: 0,
  totalOrders: 0,
  totalsByStatus: {} as Record<string, number>,
};

export const useOrdersStats = ({
  buckets,
  allTimeBuckets,
  displayBuckets,
}: Params) => {
  const allTimeDisplayBuckets = useMemo(
    () =>
      normalizeOrdersBuckets(
        allTimeBuckets.length ? allTimeBuckets : buckets,
        "all"
      ),
    [allTimeBuckets, buckets]
  );

  const displayStats = useMemo(
    () => (displayBuckets.length ? getOrdersStats(displayBuckets) : EMPTY_STATS),
    [displayBuckets]
  );

  const allTimeStats = useMemo(
    () =>
      allTimeDisplayBuckets.length
        ? getOrdersStats(allTimeDisplayBuckets)
        : displayStats,
    [allTimeDisplayBuckets, displayStats]
  );

  return {
    emptyStats: EMPTY_STATS,
    displayStats,
    allTimeStats,
    allStatusKeys: displayStats.allStatusKeys,
    maxBucketTotal: displayStats.maxBucketTotal,
    totalOrders: displayStats.totalOrders,
    totalsByStatus: displayStats.totalsByStatus,
    allTimeStatusKeys: allTimeStats.allStatusKeys,
    allTimeTotalOrders: allTimeStats.totalOrders,
    allTimeTotalsByStatus: allTimeStats.totalsByStatus,
  };
};
