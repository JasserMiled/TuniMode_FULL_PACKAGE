export type OrdersBucket = {
  label: string;
  counts: Record<string, number>;
};

export type OrdersPeriod = "day" | "month" | "year" | "all";

export type OrdersChartDatum = {
  label: string;
  total: number;
  completed: number;
  returned: number;
} & Record<string, number | string>;
