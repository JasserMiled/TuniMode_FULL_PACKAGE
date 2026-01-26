type CommissionsFiltersProps = {
  sellerFilter: string;
  monthFilter: string;
  statusFilter: string;
  onSellerChange: (value: string) => void;
  onMonthChange: (value: string) => void;
  onStatusChange: (value: string) => void;
};

const CommissionsFilters = ({
  sellerFilter,
  monthFilter,
  statusFilter,
  onSellerChange,
  onMonthChange,
  onStatusChange,
}: CommissionsFiltersProps) => (
  <div className="flex flex-wrap items-center gap-3">
    <div className="flex flex-col gap-1">
      <label className="text-xs text-neutral-500">Vendeur</label>
      <input
        value={sellerFilter}
        onChange={(event) => onSellerChange(event.target.value)}
        placeholder="Nom, email ou boutique"
        className="px-3 py-2 border rounded-md text-sm"
      />
    </div>
    <div className="flex flex-col gap-1">
      <label className="text-xs text-neutral-500">Mois</label>
      <input
        type="month"
        value={monthFilter}
        onChange={(event) => onMonthChange(event.target.value)}
        className="px-3 py-2 border rounded-md text-sm"
      />
    </div>
    <div className="flex flex-col gap-1">
      <label className="text-xs text-neutral-500">Statut</label>
      <select
        value={statusFilter}
        onChange={(event) => onStatusChange(event.target.value)}
        className="px-3 py-2 border rounded-md text-sm"
      >
        <option value="all">Tous</option>
        <option value="paid">Payées</option>
        <option value="unpaid">En attente</option>
        <option value="overdue">En retard</option>
      </select>
    </div>
  </div>
);

export default CommissionsFilters;
