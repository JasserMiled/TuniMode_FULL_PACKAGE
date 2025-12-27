type Props = {
  clientStatuses: string[];
  clientStatusFilter: string | null;
  sortOption: string;
  setClientStatusFilter: (v: string | null) => void;
  setSortOption: (v: any) => void;
};

export function ClientOrdersFilters({
  clientStatuses,
  clientStatusFilter,
  sortOption,
  setClientStatusFilter,
  setSortOption,
}: Props) {
  return (
    <div className="bg-white rounded-xl shadow p-4 mb-6">
      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label className="text-sm font-medium">Statut</label>
          <select
            value={clientStatusFilter ?? ""}
            onChange={(e) =>
              setClientStatusFilter(e.target.value || null)
            }
            className="w-full border rounded px-3 py-2"
          >
            <option value="">Tous</option>
            {clientStatuses.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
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
