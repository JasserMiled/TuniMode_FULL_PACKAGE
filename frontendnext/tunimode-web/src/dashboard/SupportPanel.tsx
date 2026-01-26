"use client";

import { useMemo } from "react";

import { useAuth } from "@/src/context/AuthContext";

import SupportAccessGuard from "./support-panel/components/SupportAccessGuard";
import SupportHeader from "./support-panel/components/SupportHeader";
import ColumnSelector from "./support-panel/components/ColumnSelector";
import SupportSearchBar from "./support-panel/components/SupportSearchBar";
import SupportTable from "./support-panel/components/SupportTable";
import PaginationControls from "./support-panel/components/PaginationControls";
import { canAccessGestion } from "./support-panel/domain/access";
import { createColumnMetaMap, getQueryColumns } from "./support-panel/domain/columns";
import { useEditableCells } from "./support-panel/hooks/useEditableCells";
import { useSupportMetadata } from "./support-panel/hooks/useSupportMetadata";
import { useSupportTableData } from "./support-panel/hooks/useSupportTableData";
import { useSupportTableState } from "./support-panel/hooks/useSupportTableState";

const PAGE_SIZES = [10, 20, 50, 100];

export default function SupportPanel() {
  const { user } = useAuth();
  const { tables, defaultSelectedTable, loading: metadataLoading, error: metadataError } =
    useSupportMetadata();
  const {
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
  } = useSupportTableState({
    tables,
    defaultSelectedTable,
    pageSizes: PAGE_SIZES,
  });

  const primaryKey = activeTable?.primaryKey ?? "id";
  const editableColumns = useMemo(
    () => new Set(activeTable?.editableColumns ?? []),
    [activeTable]
  );
  const columnMetaByName = useMemo(
    () => createColumnMetaMap(activeTable?.columns ?? []),
    [activeTable]
  );
  const queryColumns = useMemo(
    () => getQueryColumns(visibleColumns, primaryKey),
    [visibleColumns, primaryKey]
  );

  const {
    data,
    setData,
    loading: dataLoading,
    error: dataError,
    setError,
    total,
    totalPages,
  } = useSupportTableData({
    selectedTable,
    page,
    pageSize,
    searchTerm,
    sortBy,
    sortDir,
    columns: queryColumns,
  });

  const { editingValues, savingCells, setEditingValue, handleCommitCell } =
    useEditableCells({
      selectedTable,
      primaryKey,
      columnMetaByName,
      data,
      setData,
      setError,
    });

  const loading = metadataLoading || dataLoading;
  const error = metadataError ?? dataError;

  return (
    <SupportAccessGuard canAccess={canAccessGestion(user?.role)}>
      <section className="max-w-7xl mx-auto py-8 px-4">
        <SupportHeader
          tables={tables}
          selectedTable={selectedTable}
          onTableChange={setSelectedTable}
          pageSizes={PAGE_SIZES}
          pageSize={pageSize}
          onPageSizeChange={handlePageSizeChange}
        />

        <div className="mt-6 grid gap-4 lg:grid-cols-[280px,1fr]">
          <ColumnSelector
            columns={activeTable?.columns ?? []}
            visibleColumns={visibleColumns}
            onToggle={toggleColumn}
          />

          <div className="space-y-4">
            <SupportSearchBar
              searchInput={searchInput}
              onSearchInputChange={setSearchInput}
              onSearch={applySearch}
              loading={loading}
              total={total}
            />

            <SupportTable
              visibleColumns={visibleColumns}
              sortBy={sortBy}
              sortDir={sortDir}
              onSort={handleSort}
              rows={data?.rows ?? []}
              error={error}
              primaryKey={primaryKey}
              selectedTable={selectedTable}
              columnMetaByName={columnMetaByName}
              editableColumns={editableColumns}
              editingValues={editingValues}
              savingCells={savingCells}
              onChangeValue={setEditingValue}
              onCommitValue={handleCommitCell}
            />

            <PaginationControls
              page={page}
              totalPages={totalPages}
              onPrevious={() => setPage((prev) => Math.max(prev - 1, 1))}
              onNext={() => setPage((prev) => Math.min(prev + 1, totalPages))}
            />
          </div>
        </div>
      </section>
    </SupportAccessGuard>
  );
}
