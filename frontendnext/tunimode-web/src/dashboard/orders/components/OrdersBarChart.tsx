import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import DashboardEmptyState from "../../components/DashboardEmptyState";
import { formatNumber } from "../../utils/formatters";
import {
  formatStatusLabel,
  OrdersChartDatum,
  OrdersStatusItem,
} from "../domain/ordersDomain";

type OrdersBarChartProps = {
  statusItems: OrdersStatusItem[];
  chartData: OrdersChartDatum[];
  maxTotal: number;
  total: number;
};

export default function OrdersBarChart({
  statusItems,
  chartData,
  maxTotal,
  total,
}: OrdersBarChartProps) {
  return (
    <div className="bg-white border border-neutral-200 rounded-xl p-4 shadow-sm space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
        <div className="flex flex-wrap gap-4">
          {statusItems.map((item) => (
            <div key={item.key} className="flex items-center gap-2">
              <span
                className="w-3 h-3 rounded-sm"
                style={{
                  backgroundColor: item.color,
                }}
              />
              <span className="text-neutral-700">{item.label}</span>
              <span className="text-neutral-500">({formatNumber(item.count)})</span>
            </div>
          ))}
        </div>
        <div className="px-3 py-1 rounded-md bg-blue-50 border border-blue-100 text-blue-700 font-semibold">
          Total : {formatNumber(total)}
        </div>
      </div>

      {chartData.length === 0 ? (
        <DashboardEmptyState message="Aucune commande à afficher pour cette période." />
      ) : (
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
                domain={[0, Math.max(maxTotal, 1)]}
                tick={{ fontSize: 12 }}
              />
              <Tooltip
                formatter={(value, name) => [
                  formatNumber(typeof value === "number" ? value : Number(value)),
                  formatStatusLabel(String(name)),
                ]}
                labelClassName="text-sm font-semibold"
              />
              {statusItems.map((item) => (
                <Bar
                  key={item.key}
                  dataKey={item.key}
                  stackId="orders"
                  fill={item.color}
                  radius={[4, 4, 0, 0]}
                />
              ))}
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
