"use client";

import { useEffect, useMemo, useState } from "react";

import { useAuth } from "@/src/context/AuthContext";
import {
  supportPanelClient,
  SupportPanelData,
  SupportPanelTable,
} from "@/src/services/supportPanelClient";

const PAGE_SIZES = [10, 20, 50, 100];

const formatCellValue = (value: unknown) => {
  if (value === null || value === undefined) return "—";
  if (Array.isArray(value)) return value.join(", ");
  if (typeof value === "object") return JSON.stringify(value);
  return String(value);
};

const coerceEditableValue = (
  value: unknown
): string | number | boolean | null => {
  if (value === null || value === undefined) return null;
  if (
    typeof value === "string" ||
    typeof value === "number" ||
    typeof value === "boolean"
  ) {
    return value;
  }
  return JSON.stringify(value);
};

const canAccessGestion = (role?: string | null) => {
  const normalized = role?.toLowerCase();
  return normalized === "admin" || normalized === "support" || normalized === "superadmin";
};

export default function SupportPanel() {
  const { user } = useAuth();
  const [tables, setTables] = useState<SupportPanelTable[]>([]);
  const [selectedTable, setSelectedTable] = useState<string>("");
  const [visibleColumns, setVisibleColumns] = useState<string[]>([]);
  const [searchInput, setSearchInput] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(PAGE_SIZES[1]);
  const [sortBy, setSortBy] = useState<string | undefined>();
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");
  const [data, setData] = useState<SupportPanelData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [editingValues, setEditingValues] = useState<
    Record<string, string | number | boolean | null>
  >({});
  const [savingCells, setSavingCells] = useState<Record<string, boolean>>({});

  const activeTable = useMemo(
    () => tables.find((table) => table.name === selectedTable) ?? null,
    [tables, selectedTable]
  );
  const primaryKey = activeTable?.primaryKey ?? "id";
  const editableColumns = useMemo(
    () => new Set(activeTable?.editableColumns ?? []),
    [activeTable]
  );
  const columnMetaByName = useMemo(() => {
    const map = new Map<string, SupportPanelTable["columns"][number]>();
    activeTable?.columns.forEach((column) => {
      map.set(column.name, column);
    });
    return map;
  }, [activeTable]);
  const queryColumns = useMemo(() => {
    const columns = [...visibleColumns];
    if (primaryKey && !columns.includes(primaryKey)) {
      columns.push(primaryKey);
    }
    return columns;
  }, [visibleColumns, primaryKey]);

  useEffect(() => {
    let isMounted = true;
    const loadMetadata = async () => {
      setLoading(true);
      try {
        const payload = await supportPanelClient.fetchMetadata();
        if (!isMounted) return;
        setTables(payload.tables ?? []);
        const fallbackTable = payload.tables?.[0]?.name ?? "";
        setSelectedTable((prev) => prev || fallbackTable);
      } catch (err) {
        if (!isMounted) return;
        setError((err as Error).message);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    void loadMetadata();
    return () => {
      isMounted = false;
    };
  }, []);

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

  useEffect(() => {
    if (!selectedTable || !visibleColumns.length) return;
    let isMounted = true;

    const loadData = async () => {
      setLoading(true);
      setError(null);
      try {
        const payload = await supportPanelClient.fetchData({
          table: selectedTable,
          page,
          pageSize,
          search: searchTerm,
          sortBy,
          sortDir,
          columns: queryColumns,
        });
        if (!isMounted) return;
        setData(payload);
      } catch (err) {
        if (!isMounted) return;
        setError((err as Error).message);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    void loadData();
    return () => {
      isMounted = false;
    };
  }, [
    selectedTable,
    page,
    pageSize,
    searchTerm,
    sortBy,
    sortDir,
    visibleColumns,
    queryColumns,
  ]);

  if (!canAccessGestion(user?.role)) {
    return (
      <section className="max-w-5xl mx-auto py-10 px-4">
        <h1 className="text-2xl font-semibold text-neutral-900">Gestion</h1>
        <p className="mt-3 text-neutral-600">
          Vous n’avez pas accès à ce panneau.
        </p>
      </section>
    );
  }

  const handleTableChange = (value: string) => {
    setSelectedTable(value);
  };

  const toggleColumn = (column: string) => {
    setVisibleColumns((prev) => {
      if (prev.includes(column)) {
        return prev.filter((item) => item !== column);
      }
      return [...prev, column];
    });
  };

  const handleSort = (column: string) => {
    if (sortBy === column) {
      setSortDir((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortBy(column);
      setSortDir("asc");
    }
  };

  const total = data?.total ?? 0;
  const totalPages = Math.max(Math.ceil(total / pageSize), 1);
  const getCellKey = (rowId: string | number, column: string) =>
    `${rowId}:${column}`;
  const isIntegerType = (dataType?: string) =>
    ["integer", "bigint", "smallint"].includes((dataType ?? "").toLowerCase());
  const isNumericType = (dataType?: string) =>
    ["numeric", "decimal", "real", "double precision"].includes(
      (dataType ?? "").toLowerCase()
    );
  const isBooleanType = (dataType?: string) =>
    (dataType ?? "").toLowerCase() === "boolean";

  const normalizeInputValue = (
    rawValue: string | number | boolean | null,
    columnMeta?: SupportPanelTable["columns"][number]
  ) => {
    if (rawValue === null || rawValue === undefined || rawValue === "") {
      return null;
    }
    if (isBooleanType(columnMeta?.dataType)) {
      return Boolean(rawValue);
    }
    if (isIntegerType(columnMeta?.dataType)) {
      return Number(rawValue);
    }
    if (isNumericType(columnMeta?.dataType)) {
      return Number(rawValue);
    }
    return String(rawValue);
  };

  const handleCommitCell = async (
    rowId: string | number,
    column: string,
    rawValue: string | number | boolean | null
  ) => {
    if (!selectedTable) return;
    const columnMeta = columnMetaByName.get(column);
    const normalized = normalizeInputValue(rawValue, columnMeta);
    const cellKey = getCellKey(rowId, column);

    if (isIntegerType(columnMeta?.dataType) && rawValue !== null && rawValue !== "") {
      const numericValue = String(rawValue).trim();
      if (numericValue && !/^-?\d+$/.test(numericValue)) {
        setError("La valeur doit être un entier.");
        return;
      }
    }

    if (isNumericType(columnMeta?.dataType) && rawValue !== null && rawValue !== "") {
      const numericValue = Number(rawValue);
      if (!Number.isFinite(numericValue)) {
        setError("La valeur doit être un nombre.");
        return;
      }
    }

    const currentRow = data?.rows?.find(
      (row) => String(row[primaryKey]) === String(rowId)
    );
    const currentValue = currentRow?.[column] ?? null;
    if (String(currentValue ?? "") === String(normalized ?? "")) {
      setEditingValues((prev) => {
        const next = { ...prev };
        delete next[cellKey];
        return next;
      });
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
      setEditingValues((prev) => {
        const next = { ...prev };
        delete next[cellKey];
        return next;
      });
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSavingCells((prev) => {
        const next = { ...prev };
        delete next[cellKey];
        return next;
      });
    }
  };

  return (
    <section className="max-w-7xl mx-auto py-8 px-4">
      <header className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-neutral-900">Gestion</h1>
          <p className="text-sm text-neutral-500">
            Panneau support/admin sécurisé avec tables autorisées.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <label className="text-sm text-neutral-600">
            Table
            <select
              value={selectedTable}
              onChange={(event) => handleTableChange(event.target.value)}
              className="ml-2 rounded border border-neutral-300 px-3 py-2 text-sm"
            >
              {tables.map((table) => (
                <option key={table.name} value={table.name}>
                  {table.label}
                </option>
              ))}
            </select>
          </label>
          <label className="text-sm text-neutral-600">
            Page
            <select
              value={pageSize}
              onChange={(event) => {
                setPageSize(Number(event.target.value));
                setPage(1);
              }}
              className="ml-2 rounded border border-neutral-300 px-3 py-2 text-sm"
            >
              {PAGE_SIZES.map((size) => (
                <option key={size} value={size}>
                  {size}/page
                </option>
              ))}
            </select>
          </label>
        </div>
      </header>

      <div className="mt-6 grid gap-4 lg:grid-cols-[280px,1fr]">
        <aside className="rounded-lg border border-neutral-200 bg-white p-4 shadow-sm">
          <h2 className="text-sm font-semibold text-neutral-800">
            Colonnes visibles
          </h2>
          <div className="mt-3 max-h-[320px] space-y-2 overflow-y-auto pr-2 text-sm text-neutral-700">
            {activeTable?.columns.map((column) => (
              <label key={column.name} className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={visibleColumns.includes(column.name)}
                  onChange={() => toggleColumn(column.name)}
                />
                <span className="truncate">{column.name}</span>
              </label>
            ))}
          </div>
        </aside>

        <div className="space-y-4">
          <div className="flex flex-col gap-3 rounded-lg border border-neutral-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-1 items-center gap-2">
              <input
                type="text"
                value={searchInput}
                onChange={(event) => setSearchInput(event.target.value)}
                placeholder="Recherche (email, titre, etc.)"
                className="w-full rounded border border-neutral-300 px-3 py-2 text-sm"
              />
              <button
                type="button"
                onClick={() => {
                  setSearchTerm(searchInput.trim());
                  setPage(1);
                }}
                className="rounded bg-black px-4 py-2 text-sm font-semibold text-white"
              >
                Rechercher
              </button>
            </div>
            <div className="text-xs text-neutral-500">
              {loading ? "Chargement..." : `${total} résultats`}
            </div>
          </div>

          <div className="overflow-x-auto rounded-lg border border-neutral-200 bg-white shadow-sm">
            <table className="min-w-full border-collapse text-sm">
              <thead className="bg-neutral-100 text-left text-xs uppercase tracking-wide text-neutral-500">
                <tr>
                  {visibleColumns.map((column) => (
                    <th
                      key={column}
                      className="cursor-pointer px-4 py-3 font-semibold"
                      onClick={() => handleSort(column)}
                    >
                      <span className="flex items-center gap-2">
                        {column}
                        {sortBy === column && (
                          <span>{sortDir === "asc" ? "▲" : "▼"}</span>
                        )}
                      </span>
                    </th>
                  ))}
                </tr>
              </thead>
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
                {!error && data?.rows?.length === 0 && (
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
                  data?.rows?.map((row, rowIndex) => (
                    <tr
                      key={`${row[primaryKey] ?? rowIndex}-${selectedTable}`}
                      className={rowIndex % 2 ? "bg-neutral-50" : ""}
                    >
                      {visibleColumns.map((column) => {
                        const columnMeta = columnMetaByName.get(column);
                        const rowId = (row[primaryKey] ?? rowIndex) as
                          | string
                          | number;
                        const cellKey = getCellKey(rowId, column);
                        const isEditable = editableColumns.has(column);
                        const isSaving = savingCells[cellKey];
                        const pendingValue = editingValues[cellKey];
                        const currentValue =
                          pendingValue ?? coerceEditableValue(row[column]);

                        if (isEditable) {
                          if (isBooleanType(columnMeta?.dataType)) {
                            return (
                              <td key={column} className="px-4 py-3">
                                <input
                                  type="checkbox"
                                  checked={Boolean(currentValue)}
                                  disabled={isSaving}
                                  onChange={(event) => {
                                    setEditingValues((prev) => ({
                                      ...prev,
                                      [cellKey]: event.target.checked,
                                    }));
                                    void handleCommitCell(
                                      rowId,
                                      column,
                                      event.target.checked
                                    );
                                  }}
                                />
                              </td>
                            );
                          }

                          const inputType =
                            isIntegerType(columnMeta?.dataType) ||
                            isNumericType(columnMeta?.dataType)
                              ? "number"
                              : "text";
                          const step = isIntegerType(columnMeta?.dataType)
                            ? "1"
                            : isNumericType(columnMeta?.dataType)
                            ? "any"
                            : undefined;

                          return (
                            <td key={column} className="px-4 py-3">
                              <input
                                type={inputType}
                                step={step}
                                value={
                                  typeof currentValue === "boolean"
                                    ? String(currentValue)
                                    : currentValue ?? ""
                                }
                                disabled={isSaving}
                                inputMode={
                                  isIntegerType(columnMeta?.dataType)
                                    ? "numeric"
                                    : undefined
                                }
                                onChange={(event) =>
                                  setEditingValues((prev) => ({
                                    ...prev,
                                    [cellKey]: event.target.value,
                                  }))
                                }
                                onBlur={() =>
                                  void handleCommitCell(
                                    rowId,
                                    column,
                                    currentValue ?? ""
                                  )
                                }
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

                        return (
                          <td key={column} className="px-4 py-3">
                            {formatCellValue(row[column])}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((prev) => Math.max(prev - 1, 1))}
              className="rounded border border-neutral-300 px-3 py-2 text-sm disabled:opacity-50"
            >
              Précédent
            </button>
            <div className="text-sm text-neutral-600">
              Page {page} / {totalPages}
            </div>
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => setPage((prev) => Math.min(prev + 1, totalPages))}
              className="rounded border border-neutral-300 px-3 py-2 text-sm disabled:opacity-50"
            >
              Suivant
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
