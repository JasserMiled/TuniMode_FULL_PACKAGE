import type { SupportPanelTable } from "@/src/services/supportPanelClient";

import { formatCellValue } from "../domain/cellFormatting";
import { isBooleanType } from "../domain/dataTypes";
import { getEditableInputConfig } from "../domain/editing";

type EditableCellProps = {
  column: string;
  rowId: string | number;
  cellKey: string;
  columnMeta?: SupportPanelTable["columns"][number];
  isEditable: boolean;
  isSaving: boolean;
  rawValue: unknown;
  currentValue: string | number | boolean | null;
  onChangeValue: (cellKey: string, value: string | number | boolean | null) => void;
  onCommitValue: (rowId: string | number, column: string, value: string | number | boolean | null) => void;
};

export default function EditableCell({
  column,
  rowId,
  cellKey,
  columnMeta,
  isEditable,
  isSaving,
  rawValue,
  currentValue,
  onChangeValue,
  onCommitValue,
}: EditableCellProps) {
  if (!isEditable) {
    return <td className="px-4 py-3">{formatCellValue(rawValue)}</td>;
  }

  if (isBooleanType(columnMeta?.dataType)) {
    return (
      <td className="px-4 py-3">
        <input
          type="checkbox"
          checked={Boolean(currentValue)}
          disabled={isSaving}
          onChange={(event) => {
            onChangeValue(cellKey, event.target.checked);
            void onCommitValue(rowId, column, event.target.checked);
          }}
        />
      </td>
    );
  }

  const { inputType, step, inputMode } = getEditableInputConfig(
    columnMeta?.dataType
  );

  return (
    <td className="px-4 py-3">
      <input
        type={inputType}
        step={step}
        value={
          typeof currentValue === "boolean"
            ? String(currentValue)
            : currentValue ?? ""
        }
        disabled={isSaving}
        inputMode={inputMode}
        onChange={(event) => onChangeValue(cellKey, event.target.value)}
        onBlur={() => void onCommitValue(rowId, column, currentValue ?? "")}
        onKeyDown={(event) => {
          if (event.key === "Enter") {
            (event.target as HTMLInputElement).blur();
          }
        }}
        className="w-full rounded border border-neutral-200 bg-white px-2 py-1 text-sm text-neutral-800"
      />
    </td>
  );
}
