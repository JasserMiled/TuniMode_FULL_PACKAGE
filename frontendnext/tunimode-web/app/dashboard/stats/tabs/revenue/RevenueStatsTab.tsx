"use client";

import { useMemo, useState } from "react";
import { VChart } from "@visactor/react-vchart";

const NET_REVENUE_STATUSES = new Set([
  "paid",
  "shipped",
  "delivered",
  "completed",
]);

type Aggregation = "day" | "week" | "month";

type Order = {
  id: string;
  item: string;
  status: string;
  amount: number;
  date: string;
};

const mockOrders: Order[] = [
  {
    id: "CMD-1001",
    item: "Robe Safran",
    status: "completed",
    amount: 129.9,
    date: "2024-11-28",
  },
  {
    id: "CMD-1002",
    item: "Chemise Azur",
    status: "refunded",
    amount: 79.5,
    date: "2024-11-29",
  },
  {
    id: "CMD-1003",
    item: "Sneakers Atlas",
    status: "delivered",
    amount: 149.0,
    date: "2024-12-01",
  },
  {
    id: "CMD-1004",
    item: "Sac Oasis",
    status: "paid",
    amount: 189.99,
    date: "2024-12-03",
  },
  {
    id: "CMD-1005",
    item: "Jean Nomade",
    status: "cancelled",
    amount: 89.0,
    date: "2024-12-05",
  },
  {
    id: "CMD-1006",
    item: "Robe Safran",
    status: "shipped",
    amount: 129.9,
    date: "2024-12-06",
  },
  {
    id: "CMD-1007",
    item: "Ceinture Atlas",
    status: "completed",
    amount: 49.0,
    date: "2024-12-08",
  },
  {
    id: "CMD-1008",
    item: "Sneakers Atlas",
    status: "completed",
    amount: 149.0,
    date: "2024-12-09",
  },
  {
    id: "CMD-1009",
    item: "Manteau Sirocco",
    status: "paid",
    amount: 239.0,
    date: "2024-12-12",
  },
  {
    id: "CMD-1010",
    item: "Sac Oasis",
    status: "refunded",
    amount: 189.99,
    date: "2024-12-14",
  },
  {
    id: "CMD-1011",
    item: "Chemise Azur",
    status: "delivered",
    amount: 79.5,
    date: "2024-12-18",
  },
  {
    id: "CMD-1012",
    item: "Pantalon Zellige",
    status: "completed",
    amount: 110.0,
    date: "2024-12-22",
  },
  {
    id: "CMD-1013",
    item: "Pantalon Zellige",
    status: "paid",
    amount: 110.0,
    date: "2024-12-26",
  },
  {
    id: "CMD-1014",
    item: "Robe Safran",
    status: "completed",
    amount: 129.9,
    date: "2025-01-04",
  },
  {
    id: "CMD-1015",
    item: "Manteau Sirocco",
    status: "delivered",
    amount: 239.0,
    date: "2025-01-07",
  },
  {
    id: "CMD-1016",
    item: "Sneakers Atlas",
    status: "completed",
    amount: 149.0,
    date: "2025-01-09",
  },
  {
    id: "CMD-1017",
    item: "Sac Oasis",
    status: "completed",
    amount: 189.99,
    date: "2025-01-12",
  },
  {
    id: "CMD-1018",
    item: "Ceinture Atlas",
    status: "cancelled",
    amount: 49.0,
    date: "2025-01-15",
  },
  {
    id: "CMD-1019",
    item: "Robe Safran",
    status: "delivered",
    amount: 129.9,
    date: "2025-01-18",
  },
  {
    id: "CMD-1020",
    item: "Chemise Azur",
    status: "paid",
    amount: 79.5,
    date: "2025-01-22",
  },
  {
    id: "CMD-1021",
    item: "Jean Nomade",
    status: "completed",
    amount: 89.0,
    date: "2025-01-27",
  },
  {
    id: "CMD-1022",
    item: "Sneakers Atlas",
    status: "refunded",
    amount: 149.0,
    date: "2025-02-01",
  },
  {
    id: "CMD-1023",
    item: "Manteau Sirocco",
    status: "completed",
    amount: 239.0,
    date: "2025-02-03",
  },
  {
    id: "CMD-1024",
    item: "Sac Oasis",
    status: "delivered",
    amount: 189.99,
    date: "2025-02-08",
  },
  {
    id: "CMD-1025",
    item: "Pantalon Zellige",
    status: "completed",
    amount: 110.0,
    date: "2025-02-12",
  },
  {
    id: "CMD-1026",
    item: "Chemise Azur",
    status: "paid",
    amount: 79.5,
    date: "2025-02-16",
  },
  {
    id: "CMD-1027",
    item: "Jean Nomade",
    status: "completed",
    amount: 89.0,
    date: "2025-02-19",
  },
  {
    id: "CMD-1028",
    item: "Robe Safran",
    status: "shipped",
    amount: 129.9,
    date: "2025-02-21",
  },
  {
    id: "CMD-1029",
    item: "Sneakers Atlas",
    status: "completed",
    amount: 149.0,
    date: "2025-02-24",
  },
  {
    id: "CMD-1030",
    item: "Sac Oasis",
    status: "paid",
    amount: 189.99,
    date: "2025-02-28",
  },
  {
    id: "CMD-1031",
    item: "Manteau Sirocco",
    status: "delivered",
    amount: 239.0,
    date: "2025-03-04",
  },
  {
    id: "CMD-1032",
    item: "Ceinture Atlas",
    status: "completed",
    amount: 49.0,
    date: "2025-03-08",
  },
  {
    id: "CMD-1033",
    item: "Pantalon Zellige",
    status: "cancelled",
    amount: 110.0,
    date: "2025-03-10",
  },
  {
    id: "CMD-1034",
    item: "Robe Safran",
    status: "completed",
    amount: 129.9,
    date: "2025-03-12",
  },
  {
    id: "CMD-1035",
    item: "Chemise Azur",
    status: "delivered",
    amount: 79.5,
    date: "2025-03-16",
  },
  {
    id: "CMD-1036",
    item: "Sneakers Atlas",
    status: "completed",
    amount: 149.0,
    date: "2025-03-19",
  },
  {
    id: "CMD-1037",
    item: "Sac Oasis",
    status: "completed",
    amount: 189.99,
    date: "2025-03-22",
  },
  {
    id: "CMD-1038",
    item: "Jean Nomade",
    status: "paid",
    amount: 89.0,
    date: "2025-03-25",
  },
  {
    id: "CMD-1039",
    item: "Manteau Sirocco",
    status: "refunded",
    amount: 239.0,
    date: "2025-03-27",
  },
  {
    id: "CMD-1040",
    item: "Pantalon Zellige",
    status: "delivered",
    amount: 110.0,
    date: "2025-03-30",
  },
  {
    id: "CMD-1041",
    item: "Robe Safran",
    status: "paid",
    amount: 129.9,
    date: "2025-04-02",
  },
  {
    id: "CMD-1042",
    item: "Sneakers Atlas",
    status: "completed",
    amount: 149.0,
    date: "2025-04-05",
  },
  {
    id: "CMD-1043",
    item: "Sac Oasis",
    status: "delivered",
    amount: 189.99,
    date: "2025-04-08",
  },
  {
    id: "CMD-1044",
    item: "Manteau Sirocco",
    status: "completed",
    amount: 239.0,
    date: "2025-04-11",
  },
  {
    id: "CMD-1045",
    item: "Chemise Azur",
    status: "paid",
    amount: 79.5,
    date: "2025-04-13",
  },
  {
    id: "CMD-1046",
    item: "Jean Nomade",
    status: "completed",
    amount: 89.0,
    date: "2025-04-16",
  },
  {
    id: "CMD-1047",
    item: "Ceinture Atlas",
    status: "completed",
    amount: 49.0,
    date: "2025-04-19",
  },
  {
    id: "CMD-1048",
    item: "Pantalon Zellige",
    status: "delivered",
    amount: 110.0,
    date: "2025-04-21",
  },
  {
    id: "CMD-1049",
    item: "Robe Safran",
    status: "completed",
    amount: 129.9,
    date: "2025-04-23",
  },
  {
    id: "CMD-1050",
    item: "Sneakers Atlas",
    status: "shipped",
    amount: 149.0,
    date: "2025-04-25",
  },
];

const currencyFormatter = new Intl.NumberFormat("fr-FR", {
  style: "currency",
  currency: "EUR",
  maximumFractionDigits: 2,
});

const dateFormatter = new Intl.DateTimeFormat("fr-FR", {
  day: "2-digit",
  month: "short",
});

const monthFormatter = new Intl.DateTimeFormat("fr-FR", {
  month: "short",
  year: "numeric",
});

function formatCurrency(value: number) {
  return currencyFormatter.format(value);
}

function startOfDay(date: Date) {
  const next = new Date(date);
  next.setHours(0, 0, 0, 0);
  return next;
}

function endOfDay(date: Date) {
  const next = new Date(date);
  next.setHours(23, 59, 59, 999);
  return next;
}

function startOfWeek(date: Date) {
  const next = new Date(date);
  const day = (next.getDay() + 6) % 7;
  next.setDate(next.getDate() - day);
  next.setHours(0, 0, 0, 0);
  return next;
}

function endOfWeek(date: Date) {
  const start = startOfWeek(date);
  const next = new Date(start);
  next.setDate(start.getDate() + 6);
  next.setHours(23, 59, 59, 999);
  return next;
}

function startOfMonth(date: Date) {
  const next = new Date(date.getFullYear(), date.getMonth(), 1);
  next.setHours(0, 0, 0, 0);
  return next;
}

function endOfMonth(date: Date) {
  const next = new Date(date.getFullYear(), date.getMonth() + 1, 0);
  next.setHours(23, 59, 59, 999);
  return next;
}

function getPeriodConfig(aggregation: Aggregation) {
  switch (aggregation) {
    case "day":
      return { count: 30, label: "30 derniers jours" };
    case "week":
      return { count: 12, label: "12 dernières semaines" };
    case "month":
      return { count: 12, label: "12 derniers mois" };
  }
}

function getBucketLabel(aggregation: Aggregation, date: Date) {
  if (aggregation === "month") {
    return monthFormatter.format(date);
  }
  return dateFormatter.format(date);
}

function getBuckets(aggregation: Aggregation) {
  const { count } = getPeriodConfig(aggregation);
  const now = new Date();
  const buckets = [] as {
    key: string;
    label: string;
    start: Date;
    end: Date;
  }[];

  for (let i = count - 1; i >= 0; i -= 1) {
    const base = new Date(now);
    if (aggregation === "day") {
      base.setDate(now.getDate() - i);
      const start = startOfDay(base);
      const end = endOfDay(base);
      buckets.push({
        key: start.toISOString(),
        label: getBucketLabel(aggregation, start),
        start,
        end,
      });
    }

    if (aggregation === "week") {
      base.setDate(now.getDate() - i * 7);
      const start = startOfWeek(base);
      const end = endOfWeek(base);
      buckets.push({
        key: start.toISOString(),
        label: `Semaine du ${getBucketLabel(aggregation, start)}`,
        start,
        end,
      });
    }

    if (aggregation === "month") {
      base.setMonth(now.getMonth() - i, 1);
      const start = startOfMonth(base);
      const end = endOfMonth(base);
      buckets.push({
        key: start.toISOString(),
        label: getBucketLabel(aggregation, start),
        start,
        end,
      });
    }
  }

  return buckets;
}

function filterNetOrders(orders: Order[], start: Date, end: Date) {
  return orders.filter((order) => {
    if (!NET_REVENUE_STATUSES.has(order.status)) return false;
    const date = new Date(order.date);
    return date >= start && date <= end;
  });
}

function buildRevenueSeries(aggregation: Aggregation) {
  const buckets = getBuckets(aggregation);
  return buckets.map((bucket) => {
    const netOrders = filterNetOrders(mockOrders, bucket.start, bucket.end);
    const value = netOrders.reduce((sum, order) => sum + order.amount, 0);
    return {
      period: bucket.label,
      value: Number(value.toFixed(2)),
    };
  });
}

function buildItemBreakdown(aggregation: Aggregation) {
  const buckets = getBuckets(aggregation);
  const start = buckets[0].start;
  const end = buckets[buckets.length - 1].end;

  const totals = new Map<string, number>();
  filterNetOrders(mockOrders, start, end).forEach((order) => {
    totals.set(order.item, (totals.get(order.item) ?? 0) + order.amount);
  });

  return Array.from(totals.entries())
    .map(([item, amount]) => ({ item, amount: Number(amount.toFixed(2)) }))
    .sort((a, b) => b.amount - a.amount);
}

export default function RevenueStatsTab() {
  const [aggregation, setAggregation] = useState<Aggregation>("month");

  const periodConfig = getPeriodConfig(aggregation);

  const revenueSeries = useMemo(
    () => buildRevenueSeries(aggregation),
    [aggregation]
  );

  const itemBreakdown = useMemo(
    () => buildItemBreakdown(aggregation),
    [aggregation]
  );

  const totalRevenue = revenueSeries.reduce((sum, row) => sum + row.value, 0);

  const revenueChartSpec = useMemo(
    () => ({
      type: "area",
      data: [{ id: "revenue", values: revenueSeries }],
      xField: "period",
      yField: "value",
      area: {
        style: {
          fill: "rgba(37, 99, 235, 0.18)",
        },
      },
      line: {
        style: {
          stroke: "#2563eb",
          lineWidth: 2,
        },
      },
      point: {
        style: {
          size: 4,
          fill: "#1d4ed8",
        },
      },
      axes: [
        {
          orient: "bottom",
          label: { visible: true, autoRotate: true },
          tick: { visible: true },
        },
        {
          orient: "left",
          title: { text: "CA net (€)" },
          label: { visible: true },
          tick: { visible: true },
        },
      ],
      tooltip: {
        mark: {
          content: [
            {
              key: "Date",
              value: (datum: { period: string }) => datum.period,
            },
            {
              key: "CA net",
              value: (datum: { value: number }) => formatCurrency(datum.value),
            },
          ],
        },
      },
      animation: {
        appear: {
          duration: 800,
          easing: "cubicOut",
        },
      },
    }),
    [revenueSeries]
  );

  const itemChartSpec = useMemo(
    () => ({
      type: "bar",
      data: [{ id: "items", values: itemBreakdown }],
      xField: "amount",
      yField: "item",
      bar: {
        style: {
          fill: "#10b981",
          cornerRadius: 4,
        },
      },
      axes: [
        {
          orient: "left",
          label: { visible: true },
        },
        {
          orient: "bottom",
          title: { text: "Revenu net (€)" },
          label: { visible: true },
        },
      ],
      tooltip: {
        mark: {
          content: [
            {
              key: "Article",
              value: (datum: { item: string }) => datum.item,
            },
            {
              key: "Revenu net",
              value: (datum: { amount: number }) =>
                formatCurrency(datum.amount),
            },
          ],
        },
      },
      animation: {
        appear: {
          duration: 700,
          easing: "cubicOut",
        },
      },
    }),
    [itemBreakdown]
  );

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold">Revenu net</h2>
          <p className="text-sm text-neutral-600">
            Suivi du chiffre d&apos;affaires net (hors annulations et
            remboursements).
          </p>
        </div>
        <div className="flex items-center gap-2 text-sm">
          <span className="text-neutral-600">Agrégation :</span>
          {(["day", "week", "month"] as Aggregation[]).map((key) => (
            <button
              key={key}
              onClick={() => setAggregation(key)}
              className={`px-3 py-1 rounded-md border transition ${
                aggregation === key
                  ? "bg-blue-50 border-blue-500 text-blue-700"
                  : "bg-white border-neutral-200"
              }`}
            >
              {key === "day" && "Jour"}
              {key === "week" && "Semaine"}
              {key === "month" && "Mois"}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-white border border-neutral-200 rounded-2xl p-5 shadow-sm">
        <div className="text-sm text-neutral-600">Chiffre d&apos;affaires net</div>
        <div className="text-3xl font-semibold text-neutral-900">
          {formatCurrency(totalRevenue)}
        </div>
        <div className="mt-2 text-xs text-neutral-500">
          {periodConfig.label} · commandes payées, expédiées ou livrées
        </div>
      </div>

      <div className="bg-white border border-neutral-200 rounded-2xl p-5 shadow-sm space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-semibold">Évolution du CA net</h3>
            <p className="text-sm text-neutral-600">
              Tendances du chiffre d&apos;affaires sur la période sélectionnée.
            </p>
          </div>
          <span className="text-xs text-neutral-500">{periodConfig.label}</span>
        </div>
        <div className="h-[320px]">
          <VChart spec={revenueChartSpec} />
        </div>
      </div>

      <div className="bg-white border border-neutral-200 rounded-2xl p-5 shadow-sm space-y-4">
        <div>
          <h3 className="text-base font-semibold">Répartition par article</h3>
          <p className="text-sm text-neutral-600">
            Produits générant le plus de revenus nets.
          </p>
        </div>
        <div className="h-[320px]">
          <VChart spec={itemChartSpec} />
        </div>
      </div>
    </section>
  );
}
