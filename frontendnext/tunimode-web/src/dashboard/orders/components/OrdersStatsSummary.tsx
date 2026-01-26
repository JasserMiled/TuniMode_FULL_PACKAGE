import StatCard from "../../components/StatCard";
import { formatNumber } from "../../utils/formatters";

type OrdersStatsSummaryProps = {
  total: number;
  delivery: number;
  pickup: number;
};

export default function OrdersStatsSummary({
  total,
  delivery,
  pickup,
}: OrdersStatsSummaryProps) {
  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
      <div>
        <p className="text-sm text-neutral-500">Total des commandes</p>
        <p className="text-2xl font-semibold text-neutral-800">
          {formatNumber(total)}
        </p>
        <p className="text-sm text-neutral-500">
          Toutes les commandes enregistrées sur la période.
        </p>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <StatCard
          label="Commandes en livraison"
          value={formatNumber(delivery)}
          description="Livraison"
        />
        <StatCard
          label="Commandes en retrait"
          value={formatNumber(pickup)}
          description="Retrait sur place"
        />
      </div>
    </div>
  );
}
