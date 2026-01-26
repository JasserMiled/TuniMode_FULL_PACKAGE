import { useCallback, useEffect, useMemo, useState } from "react";

import type { SupportPanelTable } from "@/src/services/supportPanelClient";

type UseSupportTableStateOptions = {
  tables: SupportPanelTable[];
  defaultSelectedTable: string;
  pageSizes: number[];
};

export const useSupportTableState = ({
  tables,
  defaultSelectedTable,
  pageSizes,
}: UseSupportTableStateOptions) => {
  const [selectedTable, setSelectedTable] = useState(defaultSelectedTable);
  const [visibleColumns, setVisibleColumns] = useState<string[]>([]);
  const [searchInput, setSearchInput] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(pageSizes[1] ?? pageSizes[0] ?? 20);
  const [sortBy, setSortBy] = useState<string | undefined>();
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");

  const activeTable = useMemo(
    () => tables.find((table) => table.name === selectedTable) ?? null,
    [tables, selectedTable]
  );

  useEffect(() => {
    if (defaultSelectedTable && !selectedTable) {
      setSelectedTable(defaultSelectedTable);
    }
  }, [defaultSelectedTable, selectedTable]);

  useEffect(() => {
    if (!activeTable) return;
    setVisibleColumns(
      activeTable.defaultColumns.length
        ? activeTable.defaultColumns
        : activeTable.columns.map((column) => column.name)
    );
    setSortBy(activeTable.defaultColumns[0] ?? activeTable.columns[0]?.name);
    setSortDir("desc");
    setPage(1);
  }, [activeTable]);

  const toggleColumn = useCallback((column: string) => {
    setVisibleColumns((prev) => {
      if (prev.includes(column)) {
        return prev.filter((item) => item !== column);
      }
      return [...prev, column];
    });
  }, []);

  const handleSort = useCallback((column: string) => {
    if (sortBy === column) {
      setSortDir((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortBy(column);
      setSortDir("asc");
    }
  }, [sortBy]);

  const applySearch = useCallback(() => {
    setSearchTerm(searchInput.trim());
    setPage(1);
  }, [searchInput]);

  const handlePageSizeChange = useCallback((nextSize: number) => {
    setPageSize(nextSize);
    setPage(1);
  }, []);

  return {
    activeTable,
    selectedTable,
    setSelectedTable,
    visibleColumns,
    toggleColumn,
    searchInput,
    setSearchInput,
    searchTerm,
    applySearch,
    page,
    setPage,
    pageSize,
    handlePageSizeChange,
    sortBy,
    sortDir,
    handleSort,
  };
};
