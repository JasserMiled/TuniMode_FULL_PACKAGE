import StatCard from "../../components/StatCard";
import { formatNumber } from "../../utils/formatters";
import { OrdersStatusItem } from "../domain/ordersDomain";

type OrdersStatusGridProps = {
  statusItems: OrdersStatusItem[];
};

export default function OrdersStatusGrid({ statusItems }: OrdersStatusGridProps) {
  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {statusItems.length === 0 && (
        <StatCard
          label="Aucun statut"
          value={formatNumber(0)}
          description="Pas de commande sur cette période"
        />
      )}
      {statusItems.map((item) => (
        <div
          key={item.key}
          className="rounded-lg border border-neutral-200 bg-neutral-50 p-3"
        >
          <div className="flex items-center gap-2 text-sm text-neutral-600">
            <span
              className="w-2.5 h-2.5 rounded-full"
              style={{
                backgroundColor: item.color,
              }}
            />
            <span>{item.label}</span>
          </div>
          <p className="text-lg font-semibold text-neutral-800">
            {formatNumber(item.count)}
          </p>
        </div>
      ))}
    </div>
  );
}
