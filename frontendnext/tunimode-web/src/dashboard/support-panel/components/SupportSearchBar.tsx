type SupportSearchBarProps = {
  searchInput: string;
  onSearchInputChange: (value: string) => void;
  onSearch: () => void;
  loading: boolean;
  total: number;
};

export default function SupportSearchBar({
  searchInput,
  onSearchInputChange,
  onSearch,
  loading,
  total,
}: SupportSearchBarProps) {
  return (
    <div className="flex flex-col gap-3 rounded-lg border border-neutral-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">
      <div className="flex flex-1 items-center gap-2">
        <input
          type="text"
          value={searchInput}
          onChange={(event) => onSearchInputChange(event.target.value)}
          placeholder="Recherche (email, titre, etc.)"
          className="w-full rounded border border-neutral-300 px-3 py-2 text-sm"
        />
        <button
          type="button"
          onClick={onSearch}
          className="rounded bg-black px-4 py-2 text-sm font-semibold text-white"
        >
          Rechercher
        </button>
      </div>
      <div className="text-xs text-neutral-500">
        {loading ? "Chargement..." : `${total} résultats`}
      </div>
    </div>
  );
}
