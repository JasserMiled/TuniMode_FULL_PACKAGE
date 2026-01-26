import type { SellerCommission } from "@/src/models/Commission";
import { formatCurrency } from "@/src/dashboard/utils/formatters";
import {
  formatMonthLabel,
  statusClasses,
  statusLabels,
} from "@/src/dashboard/commissions/domain/commissionsDomain";

type CommissionRowProps = {
  row: SellerCommission;
  onMarkPaid: (row: SellerCommission) => void;
  onSelectSeller: (sellerId: number) => void;
  disableActions: boolean;
};

const CommissionRow = ({
  row,
  onMarkPaid,
  onSelectSeller,
  disableActions,
}: CommissionRowProps) => (
  <tr>
    <td className="py-3 pr-4">
      <div className="font-semibold text-neutral-800">
        {row.sellerName || row.shopName || "Vendeur"}
      </div>
      <div className="text-xs text-neutral-500">
        {row.sellerEmail ?? "—"}
      </div>
    </td>
    <td className="py-3 pr-4 capitalize">
      {formatMonthLabel(row.commissionMonth)}
    </td>
    <td className="py-3 pr-4">{formatCurrency(row.totalSales)}</td>
    <td className="py-3 pr-4">{row.totalOrders}</td>
    <td className="py-3 pr-4 font-semibold">
      {formatCurrency(row.totalCommission)}
    </td>
    <td className="py-3 pr-4">
      <span
        className={`px-2 py-1 rounded-full text-xs font-semibold ${
          statusClasses[row.status]
        }`}
      >
        {statusLabels[row.status] ?? row.status}
      </span>
    </td>
    <td className="py-3">
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => onMarkPaid(row)}
          className="px-3 py-1 text-xs font-semibold rounded-md border border-emerald-500 text-emerald-700 hover:bg-emerald-50 disabled:opacity-50"
          disabled={row.isPaid || disableActions}
        >
          Marquer payée
        </button>
        <button
          type="button"
          onClick={() => onSelectSeller(row.sellerUserId)}
          className="px-3 py-1 text-xs font-semibold rounded-md border border-neutral-300 text-neutral-700 hover:bg-neutral-100"
        >
          Voir détail
        </button>
      </div>
    </td>
  </tr>
);

export default CommissionRow;
