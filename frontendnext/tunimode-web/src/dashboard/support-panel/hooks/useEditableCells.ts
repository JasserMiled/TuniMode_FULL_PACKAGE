import type { Dispatch, SetStateAction } from "react";
import { useCallback, useState } from "react";

import {
  supportPanelClient,
  SupportPanelData,
  SupportPanelTable,
} from "@/src/services/supportPanelClient";

import { getCellKey } from "../domain/keys";
import { normalizeInputValue, validateEditableValue } from "../domain/editing";

type EditableValue = string | number | boolean | null;

type UseEditableCellsOptions = {
  selectedTable: string;
  primaryKey: string;
  columnMetaByName: Map<string, SupportPanelTable["columns"][number]>;
  data: SupportPanelData | null;
  setData: Dispatch<SetStateAction<SupportPanelData | null>>;
  setError: Dispatch<SetStateAction<string | null>>;
};

export const useEditableCells = ({
  selectedTable,
  primaryKey,
  columnMetaByName,
  data,
  setData,
  setError,
}: UseEditableCellsOptions) => {
  const [editingValues, setEditingValues] = useState<Record<string, EditableValue>>({});
  const [savingCells, setSavingCells] = useState<Record<string, boolean>>({});

  const setEditingValue = useCallback((cellKey: string, value: EditableValue) => {
    setEditingValues((prev) => ({ ...prev, [cellKey]: value }));
  }, []);

  const clearEditingValue = useCallback((cellKey: string) => {
    setEditingValues((prev) => {
      const next = { ...prev };
      delete next[cellKey];
      return next;
    });
  }, []);

  const handleCommitCell = useCallback(
    async (rowId: string | number, column: string, rawValue: EditableValue) => {
      if (!selectedTable) return;
      const columnMeta = columnMetaByName.get(column);
      const validationError = validateEditableValue(rawValue, columnMeta);
      if (validationError) {
        setError(validationError);
        return;
      }
      const normalized = normalizeInputValue(rawValue, columnMeta);
      const cellKey = getCellKey(rowId, column);

      const currentRow = data?.rows?.find(
        (row) => String(row[primaryKey]) === String(rowId)
      );
      const currentValue = currentRow?.[column] ?? null;
      if (String(currentValue ?? "") === String(normalized ?? "")) {
        clearEditingValue(cellKey);
        return;
      }

      setSavingCells((prev) => ({ ...prev, [cellKey]: true }));
      try {
        await supportPanelClient.updateCell({
          table: selectedTable,
          id: rowId,
          column,
          value: normalized,
        });
        setData((prev) => {
          if (!prev) return prev;
          return {
            ...prev,
            rows: prev.rows.map((row) =>
              String(row[primaryKey]) === String(rowId)
                ? { ...row, [column]: normalized }
                : row
            ),
          };
        });
        clearEditingValue(cellKey);
      } catch (err) {
        setError((err as Error).message);
      } finally {
        setSavingCells((prev) => {
          const next = { ...prev };
          delete next[cellKey];
          return next;
        });
      }
    },
    [
      selectedTable,
      columnMetaByName,
      data,
      primaryKey,
      setData,
      setError,
      clearEditingValue,
    ]
  );

  return { editingValues, savingCells, setEditingValue, handleCommitCell };
};
