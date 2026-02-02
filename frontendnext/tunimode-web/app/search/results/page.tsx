"use client";

import { Suspense, useCallback, useEffect, useMemo, useState } from "react";
import AppHeader from "@/src/components/AppHeader";
import { useSearchFilters } from "./hooks/useSearchFilters";
import { useSearchOptions } from "./hooks/useSearchOptions";
import { useSearchQuery } from "./hooks/useSearchQuery";
import { useSearchRouting } from "./hooks/useSearchRouting";
import { buildApiParams, removeFilter, type FilterKey } from "./domain/filters";
import { buildFilterPills } from "./domain/pills";
import SearchHeader from "./SearchHeader";
import SearchResults from "./SearchResults";
import SearchFiltersPanel from "./SearchFilters/SearchFiltersPanel";
import { FunnelIcon } from "@heroicons/react/24/outline";

type MobileFiltersButtonProps = {
  activeCount: number;
  onClick: () => void;
};

const MobileFiltersButton = ({ activeCount, onClick }: MobileFiltersButtonProps) => (
  <button
    type="button"
    onClick={onClick}
    className="md:hidden inline-flex items-center gap-2 rounded-full border border-neutral-200 bg-white px-4 py-2 text-sm font-semibold text-neutral-900 shadow-sm"
    aria-label={`Filtres (${activeCount})`}
  >
    <FunnelIcon className="h-4 w-4" aria-hidden="true" />
    Filtres ({activeCount})
  </button>
);

const SearchResultsPageContent = () => {
  const { filters, setFilters, clearFilters } = useSearchFilters();
  const { pushFilters, clearFiltersUrl } = useSearchRouting();
  const [isMobileFiltersOpen, setIsMobileFiltersOpen] = useState(false);
  const [draftFilters, setDraftFilters] = useState(filters);

  const handleApplyFilters = useCallback(
    (nextFilters: typeof filters) => {
      setFilters(nextFilters);
      pushFilters(nextFilters);
    },
    [pushFilters, setFilters]
  );

  const handleUpdateFilters = useCallback(
    (updates: Partial<typeof filters>) => {
      const nextFilters = { ...filters, ...updates };
      handleApplyFilters(nextFilters);
    },
    [filters, handleApplyFilters]
  );

  const handleNormalizeFilters = useCallback(
    (nextFilters: typeof filters) => {
      handleApplyFilters(nextFilters);
    },
    [handleApplyFilters]
  );

  useEffect(() => {
    if (!isMobileFiltersOpen) {
      setDraftFilters(filters);
    }
  }, [filters, isMobileFiltersOpen]);

  const {
    colorOptions,
    cityOptions,
    sizeOptions,
    colorsLoading,
    colorsError,
    sizesLoading,
    sizesError,
    citiesLoading,
    citiesError,
  } = useSearchOptions({ filters, onNormalize: handleNormalizeFilters });

  const requestFilters = useMemo(() => buildApiParams(filters), [filters]);
  const { results, loading, error } = useSearchQuery(requestFilters);
  const pills = useMemo(() => buildFilterPills(filters), [filters]);

  const handleApply = useCallback(() => {
    pushFilters(filters);
  }, [filters, pushFilters]);

  const handleClear = useCallback(() => {
    clearFilters(false);
    clearFiltersUrl();
  }, [clearFilters, clearFiltersUrl]);

  const handleMobileOpen = useCallback(() => {
    setDraftFilters(filters);
    setIsMobileFiltersOpen(true);
  }, [filters]);

  const handleMobileClose = useCallback(() => {
    setIsMobileFiltersOpen(false);
  }, []);

  const handleMobileUpdateFilters = useCallback(
    (updates: Partial<typeof filters>) => {
      setDraftFilters((prev) => ({ ...prev, ...updates }));
    },
    []
  );

  const handleMobileClear = useCallback(() => {
    clearFilters(false);
    setDraftFilters({ query: "" });
    clearFiltersUrl();
  }, [clearFilters, clearFiltersUrl]);

  const handleMobileApply = useCallback(() => {
    handleApplyFilters(draftFilters);
    setIsMobileFiltersOpen(false);
  }, [draftFilters, handleApplyFilters]);

  const handleRemoveFilter = useCallback(
    (key: FilterKey) => {
      const nextFilters = removeFilter(filters, key);
      handleApplyFilters(nextFilters);
    },
    [filters, handleApplyFilters]
  );

  return (
    <main className="bg-background text-foreground min-h-screen">
      <AppHeader />
      <section className="max-w-6xl mx-auto px-4 pt-10 pb-12 space-y-6">
        <div className="flex items-center justify-between gap-4 md:hidden">
          <SearchHeader query={filters.query} />

        </div>
		        <div className="flex items-center justify-end gap-4 md:hidden">
          <MobileFiltersButton activeCount={pills.length} onClick={handleMobileOpen} />
        </div>
        <div className="hidden md:block">
          <SearchHeader query={filters.query} />
        </div>
        <div className="hidden md:block">
          <SearchFiltersPanel
            filters={filters}
            pills={pills}
            colorOptions={colorOptions}
            sizeOptions={sizeOptions}
            cityOptions={cityOptions}
            colorsLoading={colorsLoading}
            colorsError={colorsError}
            sizesLoading={sizesLoading}
            sizesError={sizesError}
            citiesLoading={citiesLoading}
            citiesError={citiesError}
            onUpdateFilters={handleUpdateFilters}
            onApply={handleApply}
            onClear={handleClear}
            onRemoveFilter={handleRemoveFilter}
          />
        </div>
        <div
          className={`fixed inset-0 z-50 md:hidden transition-opacity ${
            isMobileFiltersOpen ? "opacity-100" : "pointer-events-none opacity-0"
          }`}
          role="dialog"
          aria-modal="true"
          aria-label="Filtres"
        >
          <button
            type="button"
            onClick={handleMobileClose}
            className="absolute inset-0 bg-black/40"
            aria-label="Fermer les filtres"
          />
          <div
            className={`absolute inset-x-0 bottom-0 max-h-[85vh] overflow-y-auto rounded-t-2xl bg-white px-4 pb-6 pt-4 shadow-lg transition-transform ${
              isMobileFiltersOpen ? "translate-y-0" : "translate-y-full"
            }`}
          >
            <div className="mb-2 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-neutral-900">Filtres</h2>
              <button
                type="button"
                onClick={handleMobileClose}
                className="text-sm font-semibold text-neutral-600"
              >
                Fermer
              </button>
            </div>
            <SearchFiltersPanel
              filters={draftFilters}
              pills={buildFilterPills(draftFilters)}
              colorOptions={colorOptions}
              sizeOptions={sizeOptions}
              cityOptions={cityOptions}
              colorsLoading={colorsLoading}
              colorsError={colorsError}
              sizesLoading={sizesLoading}
              sizesError={sizesError}
              citiesLoading={citiesLoading}
              citiesError={citiesError}
              onUpdateFilters={handleMobileUpdateFilters}
              onApply={handleApply}
              onClear={handleMobileClear}
              onRemoveFilter={(key) =>
                setDraftFilters((prev) => removeFilter(prev, key))
              }
            />
            <div className="mt-4">
              <button
                type="button"
                onClick={handleMobileApply}
                className="w-full rounded-full bg-[#660033] py-3 text-sm font-semibold text-white"
              >
                Appliquer
              </button>
            </div>
          </div>
        </div>
        <SearchResults results={results} loading={loading} error={error} />
      </section>
    </main>
  );
};

export default function SearchResultsPage() {
  return (
    <Suspense fallback={null}>
      <SearchResultsPageContent />
    </Suspense>
  );
}
