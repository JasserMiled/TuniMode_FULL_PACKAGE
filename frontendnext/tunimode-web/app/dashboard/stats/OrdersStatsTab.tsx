"use client";

import {
  STATUS_COLORS,
  formatStatus,
  totalFromCounts,
} from "./utilsStats";

type Bucket = {
  label: string;
  counts: Record<string, number>;
};

type Props = {
  buckets: Bucket[];
};

export default function OrdersStatsTab({ buckets }: Props) {
  if (buckets.length === 0) {
    return (
      <div className="p-6 bg-white rounded-xl border border-dashed text-neutral-600">
        Aucune commande à afficher pour cette période.
      </div>
    );
  }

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

  return (
    <div className="bg-white border border-neutral-200 rounded-xl p-4 shadow-sm space-y-4">
      {/* LEGEND + TOTAL */}
      <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
        <div className="flex flex-wrap gap-4">
          {allStatusKeys.map((status) => (
            <div key={status} className="flex items-center gap-2">
              <span
                className="w-3 h-3 rounded-sm"
                style={{ backgroundColor: STATUS_COLORS[status] ?? "#9ca3af" }}
              />
              <span className="text-neutral-700">
                {formatStatus(status)}
              </span>
            </div>
          ))}
        </div>

        <div className="px-3 py-1 rounded-md bg-blue-50 border border-blue-100 text-blue-700 font-semibold">
          Total commandes : {totalOrders}
        </div>
      </div>

      {/* STACKED BARS */}
      <div className="flex items-end gap-4 overflow-x-auto pb-2">
        {buckets.map((bucket) => {
          const total = totalFromCounts(bucket.counts);
          const barHeightPct =
            maxBucketTotal > 0
              ? Math.max((total / maxBucketTotal) * 100, 6)
              : 0;

          return (
            <div
              key={bucket.label}
              className="flex flex-col items-center min-w-[80px] gap-2"
            >
              <div className="flex items-end h-56 w-full">
                <div
                  className="flex flex-col justify-end w-full rounded-md overflow-hidden bg-neutral-100"
                  style={{ height: `${barHeightPct}%` }}
                >
                  {allStatusKeys.map((status) => {
                    const count = bucket.counts[status] ?? 0;
                    if (count === 0 || total === 0) return null;

                    const heightPct = (count / total) * 100;

                    return (
                      <div
                        key={status}
                        className="w-full"
                        style={{
                          height: `${heightPct}%`,
                          backgroundColor:
                            STATUS_COLORS[status] ?? "#9ca3af",
                        }}
                      />
                    );
                  })}
                </div>
              </div>

              <div className="text-xs text-neutral-700 text-center">
                <div className="font-semibold">{total}</div>
                <div className="text-neutral-500">{bucket.label}</div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
