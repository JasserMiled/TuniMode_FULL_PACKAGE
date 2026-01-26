import type { SupportPanelTable } from "@/src/services/supportPanelClient";

import { coerceEditableValue } from "../domain/cellFormatting";
import { getCellKey } from "../domain/keys";
import EditableCell from "./EditableCell";

type SupportTableRowProps = {
  row: Record<string, unknown>;
  rowIndex: number;
  visibleColumns: string[];
  primaryKey: string;
  selectedTable: string;
  columnMetaByName: Map<string, SupportPanelTable["columns"][number]>;
  editableColumns: Set<string>;
  editingValues: Record<string, string | number | boolean | null>;
  savingCells: Record<string, boolean>;
  onChangeValue: (cellKey: string, value: string | number | boolean | null) => void;
  onCommitValue: (rowId: string | number, column: string, value: string | number | boolean | null) => void;
};

export default function SupportTableRow({
  row,
  rowIndex,
  visibleColumns,
  primaryKey,
  selectedTable,
  columnMetaByName,
  editableColumns,
  editingValues,
  savingCells,
  onChangeValue,
  onCommitValue,
}: SupportTableRowProps) {
  const rowId = (row[primaryKey] ?? rowIndex) as string | number;

  return (
    <tr
      key={`${row[primaryKey] ?? rowIndex}-${selectedTable}`}
      className={rowIndex % 2 ? "bg-neutral-50" : ""}
    >
      {visibleColumns.map((column) => {
        const columnMeta = columnMetaByName.get(column);
        const cellKey = getCellKey(rowId, column);
        const isEditable = editableColumns.has(column);
        const isSaving = savingCells[cellKey];
        const rawValue = row[column];
        const pendingValue = editingValues[cellKey];
        const currentValue = pendingValue ?? coerceEditableValue(rawValue);

        return (
          <EditableCell
            key={column}
            column={column}
            rowId={rowId}
            cellKey={cellKey}
            columnMeta={columnMeta}
            isEditable={isEditable}
            isSaving={Boolean(isSaving)}
            rawValue={rawValue}
            currentValue={currentValue}
            onChangeValue={onChangeValue}
            onCommitValue={onCommitValue}
          />
        );
      })}
    </tr>
  );
}
