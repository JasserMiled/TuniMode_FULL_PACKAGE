"use client";

import EmptyState from "../../components/EmptyState";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  STATUS_COLORS,
  formatStatus,
  normalizeOrdersBuckets,
  totalFromCounts,
} from "../../utils/utilsStats";
import { getOrdersStats } from "./orders.selectors";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

type Bucket = {
  label: string;
  counts: Record<string, number>;
};

type Props = {
  buckets: Bucket[];
  allTimeBuckets: Bucket[];
  period: "day" | "month" | "year" | "all";
};

export default function OrdersStatsTab({
  buckets,
  allTimeBuckets,
  period,
}: Props) {
  const router = useRouter();
  const getTodayUtc = () => {
    const now = new Date();
    return new Date(
      Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate())
    );
  };
  const [cursorDate, setCursorDate] = useState<Date>(getTodayUtc());

  useEffect(() => {
    setCursorDate(getTodayUtc());
  }, [period]);

  const statusKeys = useMemo(
    () => Array.from(new Set(buckets.flatMap((b) => Object.keys(b.counts)))),
    [buckets]
  );

  const formatLabel = (date: Date, mode: "day" | "month" | "year") => {
    const y = date.getUTCFullYear();
    const m = `${date.getUTCMonth() + 1}`.padStart(2, "0");
    const d = `${date.getUTCDate()}`.padStart(2, "0");

    if (mode === "day") return `${y}-${m}-${d}`;
    if (mode === "month") return `${y}-${m}`;
    return `${y}`;
  };

  const displayBuckets = useMemo(() => {
    if (period === "all") {
      return normalizeOrdersBuckets(buckets, period);
    }

    let labels: string[] = [];
    if (period === "day") {
      const year = cursorDate.getUTCFullYear();
      const month = cursorDate.getUTCMonth();
      const start = new Date(Date.UTC(year, month, 1));
      const end = new Date(Date.UTC(year, month + 1, 0));
      const cursor = new Date(start.getTime());
      while (cursor <= end) {
        labels.push(formatLabel(cursor, "day"));
        cursor.setUTCDate(cursor.getUTCDate() + 1);
      }
    } else if (period === "month") {
      const year = cursorDate.getUTCFullYear();
      labels = Array.from({ length: 12 }, (_, index) =>
        formatLabel(new Date(Date.UTC(year, index, 1)), "month")
      );
    } else if (period === "year") {
      const year = cursorDate.getUTCFullYear();
      labels = [formatLabel(new Date(Date.UTC(year, 0, 1)), "year")];
    }
    if (!labels.length) return [];
    const bucketMap = new Map(buckets.map((b) => [b.label, b]));

    return labels.map((label) => {
      const existing = bucketMap.get(label);
      const counts = statusKeys.reduce<Record<string, number>>((acc, key) => {
        acc[key] = existing?.counts[key] ?? 0;
        return acc;
      }, {});
      return { label, counts };
    });
  }, [buckets, period, statusKeys, cursorDate]);

  const viewLabel = (() => {
    if (period === "day") {
      return cursorDate.toLocaleDateString("fr-FR", {
        month: "long",
        year: "numeric",
        timeZone: "UTC",
      });
    }
    if (period === "month" || period === "year") {
      return `${cursorDate.getUTCFullYear()}`;
    }
    return "toute la période";
  })();

  const periodLabel = {
    day: `le mois de ${viewLabel}`,
    month: `l'année ${viewLabel}`,
    year: `l'année ${viewLabel}`,
    all: "toute la période",
  }[period];

  const handleCarouselMove = (direction: -1 | 1) => {
    if (period === "day") {
      setCursorDate(
        new Date(
          Date.UTC(
            cursorDate.getUTCFullYear(),
            cursorDate.getUTCMonth() + direction,
            1
          )
        )
      );
      return;
    }
    if (period === "month" || period === "year") {
      setCursorDate(
        new Date(
          Date.UTC(cursorDate.getUTCFullYear() + direction, 0, 1)
        )
      );
    }
  };

  const allTimeDisplayBuckets = useMemo(
    () =>
      normalizeOrdersBuckets(
        allTimeBuckets.length ? allTimeBuckets : buckets,
        "all"
      ),
    [allTimeBuckets, buckets]
  );

  const emptyStats = {
    allStatusKeys: [] as string[],
    maxBucketTotal: 0,
    totalOrders: 0,
    totalsByStatus: {} as Record<string, number>,
  };

  const displayStats = displayBuckets.length
    ? getOrdersStats(displayBuckets)
    : emptyStats;
  const allTimeStats = allTimeDisplayBuckets.length
    ? getOrdersStats(allTimeDisplayBuckets)
    : displayStats;

  const { allStatusKeys, maxBucketTotal, totalOrders, totalsByStatus } =
    displayStats;
  const {
    allStatusKeys: allTimeStatusKeys,
    totalOrders: allTimeTotalOrders,
    totalsByStatus: allTimeTotalsByStatus,
  } = allTimeStats;
  const chartData = displayBuckets.map((bucket) => ({
    label: bucket.label,
    total: totalFromCounts(bucket.counts),
    completed: bucket.counts.completed ?? 0,
    returned: bucket.counts.returned ?? 0,
    ...bucket.counts,
  }));
  const formatEvolutionLabel = (name: string) => {
    if (name === "created") return "Créées";
    if (name === "completed") return "Terminées";
    if (name === "returned") return "Retournées";
    return formatStatus(name);
  };

  const handleStatusClick = (status: string) => {
    const params = new URLSearchParams();
    params.set("status", status);
    router.push(`/orders?${params.toString()}`);
  };

  return (
    <div className="space-y-6">
      <div className="bg-white border border-neutral-200 rounded-xl p-4 shadow-sm space-y-4">
        <div>
          <p className="text-sm text-neutral-500">Total des commandes</p>
          <p className="text-2xl font-semibold text-neutral-800">
            {allTimeTotalOrders}
          </p>
          <p className="text-sm text-neutral-500">
            Somme totale de toutes vos commandes depuis la création du compte.
          </p>
        </div>

        {allTimeStatusKeys.length > 0 && (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {allTimeStatusKeys.map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => handleStatusClick(status)}
                className="rounded-lg border border-neutral-200 bg-neutral-50 p-3 text-left transition hover:border-neutral-300 hover:bg-neutral-100 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 cursor-pointer"
              >
                <div className="flex items-center gap-2 text-sm text-neutral-600">
                  <span
                    className="w-2.5 h-2.5 rounded-full"
                    style={{
                      backgroundColor:
                        STATUS_COLORS[status.toLowerCase()] ?? "#9ca3af",
                    }}
                  />
                  <span>{formatStatus(status)}</span>
                </div>
                <p className="text-lg font-semibold text-neutral-800">
                  {allTimeTotalsByStatus[status] ?? 0}
                </p>
              </button>
            ))}
          </div>
        )}
      </div>

      {displayBuckets.length === 0 ? (
        <EmptyState message="Aucune commande à afficher pour cette période." />
      ) : (
        <>
          <div className="bg-white border border-neutral-200 rounded-xl p-4 shadow-sm space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-neutral-900">
                  Évolution des commandes
                </p>
                <p className="text-sm text-neutral-500">
                  Suivi des commandes créées, terminées et retournées sur{" "}
                  {periodLabel}.
                </p>
              </div>
              {period !== "all" && (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleCarouselMove(-1)}
                    className="rounded-md border border-neutral-200 bg-white px-2 py-1 text-sm text-neutral-600 hover:bg-neutral-50"
                    aria-label="Période précédente"
                  >
                    ←
                  </button>
                  <span className="text-sm font-medium text-neutral-700">
                    {viewLabel}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCarouselMove(1)}
                    className="rounded-md border border-neutral-200 bg-white px-2 py-1 text-sm text-neutral-600 hover:bg-neutral-50"
                    aria-label="Période suivante"
                  >
                    →
                  </button>
                </div>
              )}
            </div>

            <div className="w-full h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={chartData}
                  margin={{ top: 8, right: 16, left: 0, bottom: 8 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis dataKey="label" tick={{ fontSize: 12 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                  <Tooltip
                    formatter={(value, name) => [
                      typeof value === "number" ? value : Number(value) || 0,
                      formatEvolutionLabel(String(name)),
                    ]}
                    labelClassName="text-sm font-semibold"
                  />
                  <Line
                    type="monotone"
                    dataKey="total"
                    name="created"
                    stroke="#2563eb"
                    strokeWidth={2.5}
                    dot={{ r: 4 }}
                  />
                  <Line
                    type="monotone"
                    dataKey="completed"
                    name="completed"
                    stroke={STATUS_COLORS.completed ?? "#7c1d2d"}
                    strokeWidth={2.5}
                    dot={{ r: 4 }}
                  />
                  <Line
                    type="monotone"
                    dataKey="returned"
                    name="returned"
                    stroke={STATUS_COLORS.returned ?? "#f59e0b"}
                    strokeWidth={2.5}
                    dot={{ r: 4 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-white border border-neutral-200 rounded-xl p-4 shadow-sm space-y-4">
            {/* LEGEND + TOTAL */}
            <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
              <div className="flex flex-wrap gap-4">
                {allStatusKeys.map((status) => (
                  <div key={status} className="flex items-center gap-2">
                    <span
                      className="w-3 h-3 rounded-sm"
                      style={{
                        backgroundColor: STATUS_COLORS[status] ?? "#9ca3af",
                      }}
                    />
                    <span className="text-neutral-700">
                      {formatStatus(status)}
                    </span>
                    <span className="text-neutral-500">
                      ({totalsByStatus[status] ?? 0})
                    </span>
                  </div>
                ))}
              </div>

              <div className="flex items-center gap-3">
                {period !== "all" && (
                  <div className="flex items-center gap-2 text-sm">
                    <button
                      type="button"
                      onClick={() => handleCarouselMove(-1)}
                      className="rounded-md border border-neutral-200 bg-white px-2 py-1 text-sm text-neutral-600 hover:bg-neutral-50"
                      aria-label="Période précédente"
                    >
                      ←
                    </button>
                    <span className="text-sm font-medium text-neutral-700">
                      {viewLabel}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCarouselMove(1)}
                      className="rounded-md border border-neutral-200 bg-white px-2 py-1 text-sm text-neutral-600 hover:bg-neutral-50"
                      aria-label="Période suivante"
                    >
                      →
                    </button>
                  </div>
                )}
                <div className="px-3 py-1 rounded-md bg-blue-50 border border-blue-100 text-blue-700 font-semibold">
                  Total commandes : {totalOrders}
                </div>
              </div>
            </div>

            {/* STACKED BARS */}
            <div className="w-full h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={chartData}
                  margin={{ top: 8, right: 16, left: 0, bottom: 8 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis dataKey="label" tick={{ fontSize: 12 }} />
                  <YAxis
                    allowDecimals={false}
                    domain={[0, Math.max(maxBucketTotal, 1)]}
                    tick={{ fontSize: 12 }}
                  />
                  <Tooltip
                    formatter={(value, name) => [
                      typeof value === "number" ? value : Number(value) || 0,
                      formatStatus(String(name)),
                    ]}
                    labelClassName="text-sm font-semibold"
                  />
                  {allStatusKeys.map((status) => {
                    const normalizedStatus = status.toLowerCase();

                    return (
                      <Bar
                        key={status}
                        dataKey={status}
                        stackId="orders"
                        fill={STATUS_COLORS[normalizedStatus] ?? "#9ca3af"}
                        radius={[4, 4, 0, 0]}
                      />
                    );
                  })}
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
