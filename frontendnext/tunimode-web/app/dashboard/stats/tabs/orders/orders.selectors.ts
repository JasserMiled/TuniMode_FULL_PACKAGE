import { totalFromCounts } from "../../utils/utilsStats";

type Bucket = {
  label: string;
  counts: Record<string, number>;
};

type OrdersStats = {
  allStatusKeys: string[];
  maxBucketTotal: number;
  totalOrders: number;
  totalsByStatus: Record<string, number>;
};

export const getOrdersStats = (buckets: Bucket[]): OrdersStats => {
  const allStatusKeys = Array.from(
    new Set(buckets.flatMap((b) => Object.keys(b.counts)))
  );

  const totalsByStatus = buckets.reduce<Record<string, number>>(
    (acc, bucket) => {
      Object.entries(bucket.counts).forEach(([status, count]) => {
        acc[status] = (acc[status] ?? 0) + count;
      });
      return acc;
    },
    {}
  );

  const maxBucketTotal = Math.max(
    ...buckets.map((b) => totalFromCounts(b.counts)),
    1
  );

  const totalOrders = buckets.reduce(
    (acc, b) => acc + totalFromCounts(b.counts),
    0
  );

  return {
    allStatusKeys,
    maxBucketTotal,
    totalOrders,
    totalsByStatus,
  };
};
