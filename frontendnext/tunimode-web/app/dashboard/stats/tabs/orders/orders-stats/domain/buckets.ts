import { normalizeOrdersBuckets } from "../../../../utils/utilsStats";
import { getPeriodLabels } from "./dateUtils";
import { OrdersBucket, OrdersPeriod } from "./types";

export const getStatusKeys = (buckets: OrdersBucket[]) =>
  Array.from(new Set(buckets.flatMap((bucket) => Object.keys(bucket.counts))));

export const getDisplayBuckets = (
  buckets: OrdersBucket[],
  period: OrdersPeriod,
  cursorDate: Date,
  statusKeys: string[]
) => {
  if (period === "all") {
    return normalizeOrdersBuckets(buckets, period);
  }

  const labels = getPeriodLabels(period, cursorDate);
  if (!labels.length) return [];
  const bucketMap = new Map(buckets.map((bucket) => [bucket.label, bucket]));

  return labels.map((label) => {
    const existing = bucketMap.get(label);
    const counts = statusKeys.reduce<Record<string, number>>((acc, key) => {
      acc[key] = existing?.counts[key] ?? 0;
      return acc;
    }, {});
    return { label, counts };
  });
};
