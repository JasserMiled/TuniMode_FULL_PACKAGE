import DashboardEmptyState from "@/src/dashboard/components/DashboardEmptyState";
import type { SellerCommission } from "@/src/models/Commission";
import CommissionRow from "@/src/dashboard/commissions/components/CommissionRow";

type CommissionsTableProps = {
  rows: SellerCommission[];
  isLoading: boolean;
  isGenerating: boolean;
  isPaying: boolean;
  onMarkPaid: (row: SellerCommission) => void;
  onSelectSeller: (sellerId: number) => void;
};

const CommissionsTable = ({
  rows,
  isLoading,
  isGenerating,
  isPaying,
  onMarkPaid,
  onSelectSeller,
}: CommissionsTableProps) => {
  if (isLoading) {
    return (
      <div className="p-4 bg-white rounded-xl border shadow-sm">
        Chargement des commissions…
      </div>
    );
  }

  if (rows.length === 0) {
    return <DashboardEmptyState message="Aucune commission trouvée." />;
  }

  return (
    <div className="overflow-x-auto">
      <table className="min-w-full text-sm">
        <thead className="text-left text-neutral-500">
          <tr>
            <th className="py-2 pr-4">Vendeur</th>
            <th className="py-2 pr-4">Mois</th>
            <th className="py-2 pr-4">Ventes</th>
            <th className="py-2 pr-4">Commandes</th>
            <th className="py-2 pr-4">Commission</th>
            <th className="py-2 pr-4">Statut</th>
            <th className="py-2">Action</th>
          </tr>
        </thead>
        <tbody className="divide-y">
          {rows.map((row) => (
            <CommissionRow
              key={`${row.sellerUserId}-${row.commissionMonth}`}
              row={row}
              onMarkPaid={onMarkPaid}
              onSelectSeller={onSelectSeller}
              disableActions={isGenerating || isPaying}
            />
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default CommissionsTable;
