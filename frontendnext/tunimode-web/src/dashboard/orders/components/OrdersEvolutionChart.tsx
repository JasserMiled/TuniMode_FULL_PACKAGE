import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import DashboardEmptyState from "../../components/DashboardEmptyState";
import { formatNumber } from "../../utils/formatters";
import { formatStatusLabel, OrdersEvolutionDatum } from "../domain/ordersDomain";

type OrdersEvolutionChartProps = {
  evolutionData: OrdersEvolutionDatum[];
};

export default function OrdersEvolutionChart({
  evolutionData,
}: OrdersEvolutionChartProps) {
  return (
    <div className="bg-white border border-neutral-200 rounded-xl p-4 shadow-sm space-y-4">
      <div>
        <h3 className="text-lg font-semibold">Évolution des commandes</h3>
        <p className="text-sm text-neutral-500">
          Suivi des commandes créées, terminées et retournées sur la période.
        </p>
      </div>

      {evolutionData.length === 0 ? (
        <DashboardEmptyState message="Aucune commande à afficher pour cette période." />
      ) : (
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={evolutionData}
              margin={{ top: 8, right: 16, left: 0, bottom: 8 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="label" tick={{ fontSize: 12 }} />
              <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
              <Tooltip
                formatter={(value, name) => [
                  formatNumber(typeof value === "number" ? value : Number(value)),
                  formatStatusLabel(String(name)),
                ]}
                labelClassName="text-sm font-semibold"
              />
              <Line
                type="monotone"
                dataKey="total"
                stroke="#2563eb"
                strokeWidth={3}
                dot={{ r: 4 }}
              />
              <Line
                type="monotone"
                dataKey="completed"
                stroke="#22c55e"
                strokeWidth={3}
                dot={{ r: 4 }}
              />
              <Line
                type="monotone"
                dataKey="returned"
                stroke="#8b5cf6"
                strokeWidth={3}
                dot={{ r: 4 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
