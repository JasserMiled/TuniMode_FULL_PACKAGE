import { totalFromCounts } from "../../utils/utilsStats";

type Bucket = {
  label: string;
  counts: Record<string, number>;
};

type OrdersStats = {
  allStatusKeys: string[];
  maxBucketTotal: number;
  totalOrders: number;
};

export const getOrdersStats = (buckets: Bucket[]): OrdersStats => {
  const allStatusKeys = Array.from(
    new Set(buckets.flatMap((b) => Object.keys(b.counts)))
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
  };
};
