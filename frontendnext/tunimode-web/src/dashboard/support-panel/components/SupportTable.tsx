import type { SupportPanelTable } from "@/src/services/supportPanelClient";

import SupportTableHeader from "./SupportTableHeader";
import SupportTableRow from "./SupportTableRow";

type SupportTableProps = {
  visibleColumns: string[];
  sortBy?: string;
  sortDir: "asc" | "desc";
  onSort: (column: string) => void;
  rows: Record<string, unknown>[];
  error: string | null;
  primaryKey: string;
  selectedTable: string;
  columnMetaByName: Map<string, SupportPanelTable["columns"][number]>;
  editableColumns: Set<string>;
  editingValues: Record<string, string | number | boolean | null>;
  savingCells: Record<string, boolean>;
  onChangeValue: (cellKey: string, value: string | number | boolean | null) => void;
  onCommitValue: (rowId: string | number, column: string, value: string | number | boolean | null) => void;
};

export default function SupportTable({
  visibleColumns,
  sortBy,
  sortDir,
  onSort,
  rows,
  error,
  primaryKey,
  selectedTable,
  columnMetaByName,
  editableColumns,
  editingValues,
  savingCells,
  onChangeValue,
  onCommitValue,
}: SupportTableProps) {
  return (
    <div className="overflow-x-auto rounded-lg border border-neutral-200 bg-white shadow-sm">
      <table className="min-w-full border-collapse text-sm">
        <SupportTableHeader
          columns={visibleColumns}
          sortBy={sortBy}
          sortDir={sortDir}
          onSort={onSort}
        />
        <tbody>
          {error && (
            <tr>
              <td
                colSpan={Math.max(visibleColumns.length, 1)}
                className="px-4 py-6 text-center text-sm text-red-600"
              >
                {error}
              </td>
            </tr>
          )}
          {!error && rows.length === 0 && (
            <tr>
              <td
                colSpan={Math.max(visibleColumns.length, 1)}
                className="px-4 py-6 text-center text-sm text-neutral-500"
              >
                Aucune donnée disponible.
              </td>
            </tr>
          )}
          {!error &&
            rows.map((row, rowIndex) => (
              <SupportTableRow
                key={`${row[primaryKey] ?? rowIndex}-${selectedTable}`}
                row={row}
                rowIndex={rowIndex}
                visibleColumns={visibleColumns}
                primaryKey={primaryKey}
                selectedTable={selectedTable}
                columnMetaByName={columnMetaByName}
                editableColumns={editableColumns}
                editingValues={editingValues}
                savingCells={savingCells}
                onChangeValue={onChangeValue}
                onCommitValue={onCommitValue}
              />
            ))}
        </tbody>
      </table>
    </div>
  );
}
