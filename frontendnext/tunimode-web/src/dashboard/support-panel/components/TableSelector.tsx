import type { SupportPanelTable } from "@/src/services/supportPanelClient";

type TableSelectorProps = {
  tables: SupportPanelTable[];
  selectedTable: string;
  onChange: (value: string) => void;
};

export default function TableSelector({
  tables,
  selectedTable,
  onChange,
}: TableSelectorProps) {
  return (
    <label className="text-sm text-neutral-600">
      Table
      <select
        value={selectedTable}
        onChange={(event) => onChange(event.target.value)}
        className="ml-2 rounded border border-neutral-300 px-3 py-2 text-sm"
      >
        {tables.map((table) => (
          <option key={table.name} value={table.name}>
            {table.label}
          </option>
        ))}
      </select>
    </label>
  );
}
