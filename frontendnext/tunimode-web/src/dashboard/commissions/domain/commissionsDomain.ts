import type { SellerCommission } from "@/src/models/Commission";

export const formatMonthLabel = (value: string) =>
  new Intl.DateTimeFormat("fr-FR", {
    month: "long",
    year: "numeric",
  }).format(new Date(value));

export const statusLabels: Record<string, string> = {
  paid: "Payée",
  unpaid: "En attente",
  overdue: "En retard",
};

export const statusClasses: Record<string, string> = {
  paid: "bg-emerald-100 text-emerald-700",
  unpaid: "bg-amber-100 text-amber-700",
  overdue: "bg-rose-100 text-rose-700",
};

export const sumBy = (items: SellerCommission[], key: keyof SellerCommission) =>
  items.reduce((acc, item) => acc + Number(item[key] ?? 0), 0);

export type YearlyTotal = {
  year: number;
  total: number;
};

export const getYearlyTotals = (rows: SellerCommission[]): YearlyTotal[] => {
  const totals = new Map<number, number>();
  rows.forEach((row) => {
    const year = Number(row.commissionMonth?.split("-")[0]);
    if (!Number.isFinite(year)) {
      return;
    }
    totals.set(year, (totals.get(year) ?? 0) + row.totalCommission);
  });
  return Array.from(totals.entries())
    .sort((a, b) => b[0] - a[0])
    .map(([year, total]) => ({ year, total }));
};

export type DetailTotals = {
  totalCommission: number;
  paidCommission: number;
  unpaidCommission: number;
};

export const getDetailTotals = (rows: SellerCommission[]): DetailTotals => ({
  totalCommission: sumBy(rows, "totalCommission"),
  paidCommission: rows
    .filter((row) => row.isPaid)
    .reduce((acc, row) => acc + row.totalCommission, 0),
  unpaidCommission: rows
    .filter((row) => !row.isPaid)
    .reduce((acc, row) => acc + row.totalCommission, 0),
});
