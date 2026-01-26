import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  STATUS_COLORS,
  formatStatus,
} from "../../../../utils/utilsStats";
import { OrdersChartDatum, OrdersPeriod } from "../domain/types";
import OrdersPeriodNavigator from "./OrdersPeriodNavigator";

type Props = {
  chartData: OrdersChartDatum[];
  period: OrdersPeriod;
  viewLabel: string;
  allStatusKeys: string[];
  totalsByStatus: Record<string, number>;
  maxBucketTotal: number;
  totalOrders: number;
  onMove: (direction: -1 | 1) => void;
};

export default function OrdersStackedBars({
  chartData,
  period,
  viewLabel,
  allStatusKeys,
  totalsByStatus,
  maxBucketTotal,
  totalOrders,
  onMove,
}: Props) {
  return (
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
              <span className="text-neutral-700">{formatStatus(status)}</span>
              <span className="text-neutral-500">
                ({totalsByStatus[status] ?? 0})
              </span>
            </div>
          ))}
        </div>

        <div className="flex items-center gap-3">
          {period !== "all" && (
            <OrdersPeriodNavigator viewLabel={viewLabel} onMove={onMove} />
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
  );
}
