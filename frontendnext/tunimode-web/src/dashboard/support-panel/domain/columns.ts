import type { SupportPanelTable } from "@/src/services/supportPanelClient";

export const createColumnMetaMap = (
  columns: SupportPanelTable["columns"] = []
) => {
  const map = new Map<string, SupportPanelTable["columns"][number]>();
  columns.forEach((column) => {
    map.set(column.name, column);
  });
  return map;
};

export const getQueryColumns = (
  visibleColumns: string[],
  primaryKey?: string
) => {
  const columns = [...visibleColumns];
  if (primaryKey && !columns.includes(primaryKey)) {
    columns.push(primaryKey);
  }
  return columns;
};
