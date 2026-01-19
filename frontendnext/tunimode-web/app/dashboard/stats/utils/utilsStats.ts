import { ListingStats } from "@/src/models/SellerStats";

/* =======================
   LABELS & COLORS
======================= */

export const STATUS_LABELS: Record<string, string> = {
  pending: "En attente",
  confirmed: "Confirmée",
  shipped: "Expédiée",
  delivered: "Livrée",
  ready_for_pickup: "Prête",
  picked_up: "Retirée",
  received: "Reçue",
  reception_refused: "Refusée",
  completed: "Terminée",
  cancelled: "Annulée",
};

export const STATUS_COLORS: Record<string, string> = {
  pending: "#E6B8C2",            // rose poudré (attente)
  confirmed: "#C08497",         // vieux rose
  shipped: "#9F5F80",           // mauve bordeaux
  delivered: "#7C1D2D",         // burgundy (livrée)
  completed: "#5A0F1B",         // bordeaux foncé (terminée)
  reception_refused: "#F2A65A", // doré chaud (refusée)
  cancelled: "#9D0208",         // rouge foncé (annulée)
};


/* =======================
   FORMATTERS
======================= */

export const normalizeStatusKey = (status?: string) =>
  status?.toLowerCase() ?? "";

export const formatStatus = (status?: string) => {
  const key = normalizeStatusKey(status);
  return STATUS_LABELS[key] ?? key.replace(/_/g, " ") ?? "—";
};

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

/* =======================
   DATE HELPERS
======================= */

type StatsGranularity = "day" | "month" | "year";

const toUtcDate = (year: number, month: number, day: number) =>
  new Date(Date.UTC(year, month, day));

const parseLabelToDate = (label: string, mode: StatsGranularity) => {
  if (!label) return null;

  if (mode === "day") {
    const [y, m, d] = label.split("-").map(Number);
    if (!y || !m || !d) return null;
    return toUtcDate(y, m - 1, d);
  }

  if (mode === "month") {
    const [y, m] = label.split("-").map(Number);
    if (!y || !m) return null;
    return toUtcDate(y, m - 1, 1);
  }

  const year = Number(label);
  if (!year) return null;
  return toUtcDate(year, 0, 1);
};

const formatLabel = (date: Date, mode: StatsGranularity) => {
  const y = date.getUTCFullYear();
  const m = `${date.getUTCMonth() + 1}`.padStart(2, "0");
  const d = `${date.getUTCDate()}`.padStart(2, "0");

  if (mode === "day") return `${y}-${m}-${d}`;
  if (mode === "month") return `${y}-${m}`;
  return `${y}`;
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
    .filter((d): d is Date => Boolean(d))
    .sort((a, b) => a.getTime() - b.getTime());

  if (!dates.length) return null;
  return { start: dates[0], end: dates[dates.length - 1] };
};

/* =======================
   DATE RANGE GENERATOR
======================= */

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

  while (cursor <= end) {
    labels.push(formatLabel(cursor, mode));

    if (mode === "day") cursor.setUTCDate(cursor.getUTCDate() + 1);
    else if (mode === "month") cursor.setUTCMonth(cursor.getUTCMonth() + 1);
    else cursor.setUTCFullYear(cursor.getUTCFullYear() + 1);
  }

  return labels;
};

/* =======================
   NORMALIZERS
======================= */

const getTodayUtc = () => {
  const t = new Date();
  return new Date(Date.UTC(t.getUTCFullYear(), t.getUTCMonth(), t.getUTCDate()));
};

export const normalizeOrdersBuckets = (
  buckets: { label: string; counts: Record<string, number> }[],
  period: "day" | "month" | "year" | "all"
) => {
  if (!buckets.length) return [];

  const granularity =
    period === "all" ? inferGranularity(buckets[0].label) : period;

  const range = getRangeFromLabels(
    buckets.map((b) => b.label),
    granularity
  );
  if (!range) return [];

  range.end = getTodayUtc();

  const statusKeys = Array.from(
    new Set(buckets.flatMap((b) => Object.keys(b.counts)))
  );

  const labels = generateDateRange(
    formatLabel(range.start, granularity),
    formatLabel(range.end, granularity),
    granularity
  );

  const bucketMap = new Map(buckets.map((b) => [b.label, b]));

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
  if (!buckets.length) return [];

  const granularity =
    period === "all" ? inferGranularity(buckets[0].label) : period;

  const range = getRangeFromLabels(
    buckets.map((b) => b.label),
    granularity
  );
  if (!range) return [];

  range.end = getTodayUtc();

  const labels = generateDateRange(
    formatLabel(range.start, granularity),
    formatLabel(range.end, granularity),
    granularity
  );

  const bucketMap = new Map(buckets.map((b) => [b.label, b]));

  return labels.map((label) => ({
    label,
    total: bucketMap.get(label)?.total ?? 0,
  }));
};

/* =======================
   LISTING STATUS
======================= */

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
