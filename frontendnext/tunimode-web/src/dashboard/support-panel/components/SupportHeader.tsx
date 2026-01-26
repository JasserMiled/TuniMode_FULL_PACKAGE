import type { SupportPanelTable } from "@/src/services/supportPanelClient";

import TableSelector from "./TableSelector";

type SupportHeaderProps = {
  tables: SupportPanelTable[];
  selectedTable: string;
  onTableChange: (value: string) => void;
  pageSizes: number[];
  pageSize: number;
  onPageSizeChange: (value: number) => void;
};

export default function SupportHeader({
  tables,
  selectedTable,
  onTableChange,
  pageSizes,
  pageSize,
  onPageSizeChange,
}: SupportHeaderProps) {
  return (
    <header className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
      <div>
        <h1 className="text-2xl font-semibold text-neutral-900">Gestion</h1>
        <p className="text-sm text-neutral-500">
          Panneau support/admin sécurisé avec tables autorisées.
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <TableSelector
          tables={tables}
          selectedTable={selectedTable}
          onChange={onTableChange}
        />
        <label className="text-sm text-neutral-600">
          Page
          <select
            value={pageSize}
            onChange={(event) => onPageSizeChange(Number(event.target.value))}
            className="ml-2 rounded border border-neutral-300 px-3 py-2 text-sm"
          >
            {pageSizes.map((size) => (
              <option key={size} value={size}>
                {size}/page
              </option>
            ))}
          </select>
        </label>
      </div>
    </header>
  );
}
