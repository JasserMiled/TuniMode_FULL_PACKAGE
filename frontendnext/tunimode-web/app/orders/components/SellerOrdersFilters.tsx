type Props = {
  sellerStatuses: string[];
  sellerStatusFilter: string | null;
  sellerReferenceFilter: string;
  sortOption: string;
  setSellerStatusFilter: (v: string | null) => void;
  setSellerReferenceFilter: (v: string) => void;
  setSortOption: (v: any) => void;
};

export function SellerOrdersFilters({
  sellerStatuses,
  sellerStatusFilter,
  sellerReferenceFilter,
  sortOption,
  setSellerStatusFilter,
  setSellerReferenceFilter,
  setSortOption,
}: Props) {
  return (
    <div className="bg-white rounded-xl shadow p-4 mb-6">
      <div className="grid gap-4 md:grid-cols-3">
        <div>
          <label className="text-sm font-medium">Statut</label>
          <select
            value={sellerStatusFilter ?? ""}
            onChange={(e) =>
              setSellerStatusFilter(e.target.value || null)
            }
            className="w-full border rounded px-3 py-2"
          >
            <option value="">Tous</option>
            {sellerStatuses.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="text-sm font-medium">Référence</label>
          <input
            value={sellerReferenceFilter}
            onChange={(e) => setSellerReferenceFilter(e.target.value)}
            className="w-full border rounded px-3 py-2"
            placeholder="REF-123"
          />
        </div>

        <div>
          <label className="text-sm font-medium">Trier par</label>
          <select
            value={sortOption}
            onChange={(e) => setSortOption(e.target.value)}
            className="w-full border rounded px-3 py-2"
          >
            <option value="date_desc">Date ↓</option>
            <option value="date_asc">Date ↑</option>
            <option value="status_asc">Statut A–Z</option>
            <option value="status_desc">Statut Z–A</option>
          </select>
        </div>
      </div>
    </div>
  );
}
