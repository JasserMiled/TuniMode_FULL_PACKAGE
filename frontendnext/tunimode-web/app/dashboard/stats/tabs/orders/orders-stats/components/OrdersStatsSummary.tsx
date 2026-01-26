import OrdersStatusCards from "./OrdersStatusCards";

type Props = {
  allTimeTotalOrders: number;
  allTimeStatusKeys: string[];
  allTimeTotalsByStatus: Record<string, number>;
  onStatusClick: (status: string) => void;
};

export default function OrdersStatsSummary({
  allTimeTotalOrders,
  allTimeStatusKeys,
  allTimeTotalsByStatus,
  onStatusClick,
}: Props) {
  return (
    <div className="bg-white border border-neutral-200 rounded-xl p-4 shadow-sm space-y-4">
      <div>
        <p className="text-sm text-neutral-500">Total des commandes</p>
        <p className="text-2xl font-semibold text-neutral-800">
          {allTimeTotalOrders}
        </p>
        <p className="text-sm text-neutral-500">
          Somme totale de toutes vos commandes depuis la création du compte.
        </p>
      </div>

      {allTimeStatusKeys.length > 0 && (
        <OrdersStatusCards
          statusKeys={allTimeStatusKeys}
          totalsByStatus={allTimeTotalsByStatus}
          onStatusClick={onStatusClick}
        />
      )}
    </div>
  );
}
