import { DashboardOrdersBucket } from "../../services/dashboardTypes";

export const STATUS_COLORS: Record<string, string> = {
  pending: "#f59e0b",
  completed: "#22c55e",
  cancelled: "#ef4444",
  refunded: "#8b5cf6",
  shipped: "#0ea5e9",
  processing: "#6366f1",
};

const DEFAULT_STATUS_COLOR = "#9ca3af";

export type OrdersStatusItem = {
  key: string;
  label: string;
  count: number;
  color: string;
};

export type OrdersChartDatum = {
  label: string;
  total: number;
  [key: string]: number | string;
};

export type OrdersEvolutionDatum = {
  label: string;
  total: number;
  completed: number;
  returned: number;
};

export const formatStatusLabel = (status: string) =>
  status
    .replace(/_/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());

export const getBucketCount = (
  counts: Record<string, number>,
  candidates: string[]
) => {
  for (const candidate of candidates) {
    if (candidate in counts) {
      return counts[candidate] ?? 0;
    }
  }
  return 0;
};

export const buildChartData = (
  buckets: DashboardOrdersBucket[]
): OrdersChartDatum[] =>
  buckets.map((bucket) => ({
    label: bucket.label,
    total: bucket.total,
    ...bucket.counts,
  }));

export const buildEvolutionData = (
  buckets: DashboardOrdersBucket[]
): OrdersEvolutionDatum[] =>
  buckets.map((bucket) => {
    const counts = bucket.counts ?? {};

    return {
      label: bucket.label,
      total: bucket.total,
      completed: getBucketCount(counts, ["completed", "delivered"]),
      returned: getBucketCount(counts, ["returned", "refunded"]),
    };
  });

export const getMaxTotal = (buckets: DashboardOrdersBucket[]) =>
  Math.max(0, ...buckets.map((bucket) => bucket.total));

export const buildStatusItems = (byStatus: Record<string, number>) =>
  Object.keys(byStatus).map((status) => {
    const normalizedStatus = status.toLowerCase();

    return {
      key: status,
      label: formatStatusLabel(status),
      count: byStatus[status] ?? 0,
      color: STATUS_COLORS[normalizedStatus] ?? DEFAULT_STATUS_COLOR,
    };
  });
