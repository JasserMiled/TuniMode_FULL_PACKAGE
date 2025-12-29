"use client";

import { Suspense, useCallback, useMemo } from "react";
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

const SearchResultsPageContent = () => {
  const { filters, setFilters, clearFilters } = useSearchFilters();
  const { pushFilters } = useSearchRouting();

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
    const nextFilters = clearFilters(true);
    pushFilters(nextFilters);
  }, [clearFilters, pushFilters]);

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
        <SearchHeader query={filters.query} />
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
