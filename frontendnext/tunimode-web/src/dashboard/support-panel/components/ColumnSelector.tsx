import type { SupportPanelTable } from "@/src/services/supportPanelClient";

type ColumnSelectorProps = {
  columns: SupportPanelTable["columns"];
  visibleColumns: string[];
  onToggle: (column: string) => void;
};

export default function ColumnSelector({
  columns,
  visibleColumns,
  onToggle,
}: ColumnSelectorProps) {
  return (
    <aside className="rounded-lg border border-neutral-200 bg-white p-4 shadow-sm">
      <h2 className="text-sm font-semibold text-neutral-800">Colonnes visibles</h2>
      <div className="mt-3 max-h-[320px] space-y-2 overflow-y-auto pr-2 text-sm text-neutral-700">
        {columns.map((column) => (
          <label key={column.name} className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={visibleColumns.includes(column.name)}
              onChange={() => onToggle(column.name)}
            />
            <span className="truncate">{column.name}</span>
          </label>
        ))}
      </div>
    </aside>
  );
}
