import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { OrdersChartDatum, OrdersPeriod } from "../domain/types";
import OrdersPeriodNavigator from "./OrdersPeriodNavigator";

type Props = {
  chartData: OrdersChartDatum[];
  period: OrdersPeriod;
  periodLabel: string;
  viewLabel: string;
  onMove: (direction: -1 | 1) => void;
  formatEvolutionLabel: (name: string) => string;
  statusColors: Record<string, string>;
};

export default function OrdersEvolutionChart({
  chartData,
  period,
  periodLabel,
  viewLabel,
  onMove,
  formatEvolutionLabel,
  statusColors,
}: Props) {
  return (
    <div className="bg-white border border-neutral-200 rounded-xl p-4 shadow-sm space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-neutral-900">
            Évolution des commandes
          </p>
          <p className="text-sm text-neutral-500">
            Suivi des commandes créées, terminées et retournées sur {periodLabel}.
          </p>
        </div>
        {period !== "all" && (
          <OrdersPeriodNavigator viewLabel={viewLabel} onMove={onMove} />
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
              stroke={statusColors.completed ?? "#7c1d2d"}
              strokeWidth={2.5}
              dot={{ r: 4 }}
            />
            <Line
              type="monotone"
              dataKey="returned"
              name="returned"
              stroke={statusColors.returned ?? "#f59e0b"}
              strokeWidth={2.5}
              dot={{ r: 4 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
