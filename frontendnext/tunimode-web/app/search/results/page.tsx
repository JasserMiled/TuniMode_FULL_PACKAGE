"use client";

import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { SearchFilters, useSearch } from "@/src/context/SearchContext";
import AppHeader from "@/src/components/AppHeader";
import ListingsGrid from "@/src/components/ListingsGrid";
import ActiveFiltersSummary, {
  ActiveFilterKey,
} from "@/src/components/ActiveFiltersSummary";
import QuickFiltersDialog, {
  QuickFiltersSelection,
} from "@/src/components/QuickFiltersDialog";
import {
  buildResultsUrl,
  filtersFromParams,
  toApiFilterParams,
} from "@/src/utils/searchFilters";
import { sanitizeText } from "@/src/utils/sanitize";
import { listingsClient } from "@/src/services/listingsClient";
import { useQuery } from "@tanstack/react-query";
import { listingsQueryOptions } from "@/src/services/queries";
import { queryKeys } from "@/src/services/queryKeys";
import type { Listing } from "@/src/models/Listing";

function SearchResultsPageContent() {
  const params = useSearchParams();
  const router = useRouter();
  const { setSearch, lastSearch } = useSearch();
  const lastSearchRef = useRef(lastSearch);

  const paramsString = params.toString();

  useEffect(() => {
    lastSearchRef.current = lastSearch;
  }, [lastSearch]);

  const buildFilters = useCallback(
    () => filtersFromParams(params, lastSearchRef.current),
    [paramsString]
  );

  const [filters, setFilters] = useState<SearchFilters>(buildFilters);
  const [queryInput, setQueryInput] = useState(filters.query ?? "");
  const [filtersDialogOpen, setFiltersDialogOpen] = useState(false);

  useEffect(() => {
    const nextFilters = buildFilters();
    setFilters((prev) => {
      const same = JSON.stringify(prev) === JSON.stringify(nextFilters);
      return same ? prev : nextFilters;
    });
    setQueryInput(nextFilters.query ?? "");
  }, [buildFilters]);

  useEffect(() => {
    setSearch(filters);
  }, [filters, setSearch]);

  const requestFilters = useMemo(() => toApiFilterParams(filters), [filters]);

const {
  data: results = [],
  isLoading: loading,
  error,
  refetch,
} = useQuery<Listing[]>({
  ...listingsQueryOptions(requestFilters),
  queryKey: queryKeys.listings({ scope: "search", requestFilters }),
});

  const fetchError = error instanceof Error ? error.message : null;
  const safeQueryLabel = sanitizeText(filters.query);

  const handleQuerySubmit = () => {
    const trimmedQuery = queryInput.trim();
    const nextFilters = { ...filters, query: trimmedQuery };
    setFilters(nextFilters);
    setSearch(nextFilters);
    router.push(buildResultsUrl(nextFilters));
  };

  const handleFiltersApplied = (selection: QuickFiltersSelection) => {
    const nextFilters: SearchFilters = {
      ...filters,
      city: selection.city ?? undefined,
      minPrice: selection.minPrice ?? undefined,
      maxPrice: selection.maxPrice ?? undefined,
      categoryId: selection.categoryId ?? undefined,
      sizes: selection.sizes ?? [],
      colors: selection.colors ?? [],
      deliveryAvailable: selection.deliveryAvailable ?? undefined,
    };

    setFilters(nextFilters);
    setSearch(nextFilters);
    router.push(buildResultsUrl(nextFilters));
  };

  const handleClearFilters = () => {
    const preservedQuery = filters.query ?? "";
    const cleared: SearchFilters = { query: preservedQuery };
    setFilters(cleared);
    setQueryInput(preservedQuery);
    setSearch(cleared);
    router.push(buildResultsUrl(cleared));
  };

  const handleRemoveFilter = (key: ActiveFilterKey) => {
    const next: SearchFilters = { ...filters };

    switch (key) {
      case "query":
        next.query = "";
        setQueryInput("");
        break;
      case "city":
        next.city = undefined;
        break;
      case "price":
        next.minPrice = undefined;
        next.maxPrice = undefined;
        break;
      case "category":
        next.categoryId = undefined;
        break;
      case "sizes":
        next.sizes = [];
        break;
      case "colors":
        next.colors = [];
        break;
      case "delivery":
        next.deliveryAvailable = undefined;
        break;
      case "gender":
        next.gender = undefined;
        break;
      default:
        break;
    }

    setFilters(next);
    setSearch(next);
    router.push(buildResultsUrl(next));
  };

  const quickFiltersSelection: QuickFiltersSelection = useMemo(
    () => ({
      city: filters.city ?? null,
      minPrice: filters.minPrice ?? null,
      maxPrice: filters.maxPrice ?? null,
      categoryId: filters.categoryId ?? null,
      sizes: filters.sizes ?? [],
      colors: filters.colors ?? [],
      deliveryAvailable: filters.deliveryAvailable ?? null,
    }),
    [
      filters.categoryId,
      filters.city,
      filters.colors,
      filters.deliveryAvailable,
      filters.maxPrice,
      filters.minPrice,
      filters.sizes,
    ]
  );

  type FilterPill = {
    key: ActiveFilterKey | "brand" | "condition" | "material" | "sort";
    label: string;
    active: boolean;
    disabled?: boolean;
  };

  const filterPills: FilterPill[] = [
    { key: "category", label: "Catégorie", active: !!filters.categoryId },
    { key: "sizes", label: "Taille", active: (filters.sizes?.length ?? 0) > 0 },
    { key: "brand", label: "Marque", active: false, disabled: true },
    { key: "condition", label: "État", active: false, disabled: true },
    { key: "colors", label: "Couleur", active: (filters.colors?.length ?? 0) > 0 },
    {
      key: "price",
      label: "Prix",
      active: filters.minPrice !== undefined || filters.maxPrice !== undefined,
    },
    { key: "material", label: "Matière", active: false, disabled: true },
    { key: "sort", label: "Classer par", active: false, disabled: true },
  ];

  const openFilters = () => setFiltersDialogOpen(true);

  return (
    <main className="bg-background text-foreground min-h-screen">

      <AppHeader />

      <section className="max-w-6xl mx-auto px-4 pt-10 pb-12 space-y-6">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold text-neutral-900">
            Résultats de recherche
          </h1>
          <p className="text-sm text-neutral-600">
            Résultats pour : <span className="font-semibold">{safeQueryLabel}</span>
          </p>
        </div>

        <div className="bg-white border border-neutral-200 rounded-xl px-4 py-4 shadow-sm space-y-4">
          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            {filterPills.map((pill) => (
              <button
                key={pill.key}
                onClick={!pill.disabled ? openFilters : undefined}
                disabled={pill.disabled}
                className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition ${
                  pill.active
                    ? "border-[#00A0B0] bg-[#E0F7FA] text-[#005B63]"
                    : "border-neutral-300 bg-white text-neutral-700 hover:border-[#00A0B0] hover:text-[#005B63]"
                } ${pill.disabled ? "opacity-50 cursor-not-allowed" : "cursor-pointer"}`}
              >
                <span>{pill.label}</span>
                <span className="text-neutral-400">⌄</span>
              </button>
            ))}
          </div>

          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
            <div className="flex-1 min-w-0">
              <ActiveFiltersSummary filters={filters} onRemove={handleRemoveFilter} />
            </div>

            <div className="flex items-center gap-3">
              <div className="relative flex-1 min-w-[200px] sm:min-w-[260px]">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400">
                  🔍
                </span>
                <input
                  value={queryInput}
                  onChange={(e) => setQueryInput(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleQuerySubmit()}
                  placeholder="Rechercher dans les résultats"
                  className="w-full rounded-full border border-neutral-200 bg-white pl-9 pr-3 py-2 text-sm text-neutral-800 shadow-inner focus:outline-none focus:ring-2 focus:ring-[#00A0B0]"
                />
              </div>
              <button
                onClick={handleQuerySubmit}
                className="px-4 py-2 text-sm font-semibold text-white bg-[#00A0B0] rounded-full hover:bg-[#008A97] transition"
              >
                Mettre à jour
              </button>
              <button
                onClick={handleClearFilters}
                className="text-sm font-semibold text-[#007C89] hover:underline whitespace-nowrap"
              >
                Effacer les filtres
              </button>
            </div>
          </div>
        </div>

        <QuickFiltersDialog
          open={filtersDialogOpen}
          onClose={() => setFiltersDialogOpen(false)}
          initialSelection={quickFiltersSelection}
          onApply={handleFiltersApplied}
          onReset={handleClearFilters}
        />

        {loading && <div className="py-6 text-neutral-600">Chargement...</div>}
        {fetchError && <div className="py-6 text-red-600">{fetchError}</div>}

        {!loading && !fetchError && (
          <>
            {results.length === 0 ? (
              <p className="text-neutral-500 py-6">Aucun résultat trouvé.</p>
            ) : (
              <ListingsGrid
                listings={results}
                columns={{ base: 2, sm: 3, md: 4, lg: 5 }}
                rows={{ base: 2, sm: 2, md: 2, lg: 2 }}
              />
            )}
          </>
        )}
      </section>
    </main>
  );
}

export default function SearchResultsPage() {
  return (
    <Suspense fallback={null}>
      <SearchResultsPageContent />
    </Suspense>
  );
}
