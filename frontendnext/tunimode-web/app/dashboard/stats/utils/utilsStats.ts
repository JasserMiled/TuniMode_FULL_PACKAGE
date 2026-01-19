import { ListingStats } from "@/src/models/SellerStats";

export const STATUS_LABELS: Record<string, string> = {
  pending: "En attente",
  confirmed: "Confirmée",
  shipped: "Expédiée",
  delivred: "Livrée",
  delivered: "Livrée",
  ready_for_pickup: "Prête",
  picked_up: "Retirée",
  received: "Reçue",
  reception_refused: "Refusée",
  completed: "Terminée",
  cancelled: "Annulée",
};

export const STATUS_COLORS: Record<string, string> = {
  pending: "#f59e0b",
  confirmed: "#3b82f6",
  shipped: "#6366f1",
  delivred: "#22c55e",
  delivered: "#22c55e",
  ready_for_pickup: "#0ea5e9",
  picked_up: "#14b8a6",
  received: "#16a34a",
  reception_refused: "#ef4444",
  completed: "#0f766e",
  cancelled: "#dc2626",
};

export const formatStatus = (status?: string) =>
  STATUS_LABELS[status ?? ""] ?? status?.replace(/_/g, " ") ?? "—";

export const formatDate = (value?: string | null) => {
  if (!value) return "Date inconnue";
  return new Date(value).toLocaleDateString("fr-FR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

export const totalFromCounts = (counts?: Record<string, number>) =>
  Object.values(counts ?? {}).reduce((acc, v) => acc + v, 0);

export const paginate = <T,>(items: T[], page: number, size: number) => {
  const start = (page - 1) * size;
  return items.slice(start, start + size);
};

export const formatCurrency = (value: number) =>
  `${value.toLocaleString("fr-FR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })} DT`;

type StatsGranularity = "day" | "month" | "year";

const toUtcDate = (year: number, month: number, day: number) =>
  new Date(Date.UTC(year, month, day));

const parseLabelToDate = (label: string, mode: StatsGranularity) => {
  if (!label) return null;
  if (mode === "day") {
    const [year, month, day] = label.split("-").map(Number);
    if (!year || !month || !day) return null;
    return toUtcDate(year, month - 1, day);
  }

  if (mode === "month") {
    const [year, month] = label.split("-").map(Number);
    if (!year || !month) return null;
    return toUtcDate(year, month - 1, 1);
  }

  const year = Number(label);
  if (!year) return null;
  return toUtcDate(year, 0, 1);
};

const formatLabel = (date: Date, mode: StatsGranularity) => {
  const year = date.getUTCFullYear();
  const month = `${date.getUTCMonth() + 1}`.padStart(2, "0");
  const day = `${date.getUTCDate()}`.padStart(2, "0");

  if (mode === "day") {
    return `${year}-${month}-${day}`;
  }

  if (mode === "month") {
    return `${year}-${month}`;
  }

  return `${year}`;
};

const inferGranularity = (label: string): StatsGranularity => {
  if (/^\d{4}-\d{2}-\d{2}$/.test(label)) return "day";
  if (/^\d{4}-\d{2}$/.test(label)) return "month";
  return "year";
};

const getRangeFromLabels = (
  labels: string[],
  mode: StatsGranularity
): { start: Date; end: Date } | null => {
  const dates = labels
    .map((label) => parseLabelToDate(label, mode))
    .filter((date): date is Date => Boolean(date))
    .sort((a, b) => a.getTime() - b.getTime());

  if (dates.length === 0) return null;
  return { start: dates[0], end: dates[dates.length - 1] };
};

export const generateDateRange = (
  startDate: string,
  endDate: string,
  mode: StatsGranularity
) => {
  const start = parseLabelToDate(startDate, mode);
  const end = parseLabelToDate(endDate, mode);
  if (!start || !end) return [];

  const labels: string[] = [];
  const cursor = new Date(start.getTime());

  while (cursor.getTime() <= end.getTime()) {
    labels.push(formatLabel(cursor, mode));

    if (mode === "day") {
      cursor.setUTCDate(cursor.getUTCDate() + 1);
    } else if (mode === "month") {
      cursor.setUTCMonth(cursor.getUTCMonth() + 1);
    } else {
      cursor.setUTCFullYear(cursor.getUTCFullYear() + 1);
    }
  }

  return labels;
};

export const normalizeOrdersBuckets = (
  buckets: { label: string; counts: Record<string, number> }[],
  period: "day" | "month" | "year" | "all"
) => {
  if (buckets.length === 0) return [];
  const granularity =
    period === "all" ? inferGranularity(buckets[0]?.label ?? "") : period;
  const range = getRangeFromLabels(
    buckets.map((bucket) => bucket.label),
    granularity
  );
  if (!range) return [];

  const statusKeys = Array.from(
    new Set(buckets.flatMap((bucket) => Object.keys(bucket.counts)))
  );
  const labels = generateDateRange(
    formatLabel(range.start, granularity),
    formatLabel(range.end, granularity),
    granularity
  );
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

export const normalizeRevenueBuckets = (
  buckets: { label: string; total: number }[],
  period: "day" | "month" | "year" | "all"
) => {
  if (buckets.length === 0) return [];
  const granularity =
    period === "all" ? inferGranularity(buckets[0]?.label ?? "") : period;
  const range = getRangeFromLabels(
    buckets.map((bucket) => bucket.label),
    granularity
  );
  if (!range) return [];

  const labels = generateDateRange(
    formatLabel(range.start, granularity),
    formatLabel(range.end, granularity),
    granularity
  );
  const bucketMap = new Map(buckets.map((bucket) => [bucket.label, bucket]));

  return labels.map((label) => ({
    label,
    total: bucketMap.get(label)?.total ?? 0,
  }));
};

export const getListingStatusInfo = (listing: ListingStats) => {
  const rawStatus =
    listing.status ??
    listing.listing?.status ??
    (listing.listing?.isDeleted ? "deleted" : "active");

  const isDeleted = rawStatus === "deleted";

  return {
    label: isDeleted ? "Supprimée" : "Active",
    classes: isDeleted
      ? "border border-red-200 bg-red-50 text-red-700"
      : "border border-green-200 bg-green-50 text-green-700",
  };
};
