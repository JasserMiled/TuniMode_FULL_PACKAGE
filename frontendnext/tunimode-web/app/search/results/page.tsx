"use client";

import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { SearchFilters, useSearch } from "@/src/context/SearchContext";
import AppHeader from "@/src/components/AppHeader";
import ListingsGrid from "@/src/components/ListingsGrid";
import ActiveFiltersSummary, {
  ActiveFilterKey,
} from "@/src/components/ActiveFiltersSummary";
import CategoryTreePicker from "@/src/components/CategoryTreePicker";
import ColorMultiSelect from "@/src/components/ColorMultiSelect";
import SizeMultiSelect from "@/src/components/SizeMultiSelect";
import {
  buildResultsUrl,
  filtersFromParams,
  toApiFilterParams,
} from "@/src/utils/searchFilters";
import {
  listingsClient,
  type CityOption,
  type ColorOption,
} from "@/src/services/listingsClient";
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
  const [activeDropdown, setActiveDropdown] = useState<
    ActiveFilterKey | "price" | null
  >(null);
  const [minPriceInput, setMinPriceInput] = useState(
    filters.minPrice?.toString() ?? ""
  );
  const [maxPriceInput, setMaxPriceInput] = useState(
    filters.maxPrice?.toString() ?? ""
  );
  const [colorOptions, setColorOptions] = useState<ColorOption[]>([]);
  const [colorsLoading, setColorsLoading] = useState(false);
  const [colorsError, setColorsError] = useState<string | null>(null);
  const [sizeOptions, setSizeOptions] = useState<string[]>([]);
  const [sizesLoading, setSizesLoading] = useState(false);
  const [sizesError, setSizesError] = useState<string | null>(null);
  const [cityOptions, setCityOptions] = useState<CityOption[]>([]);
  const [citiesLoading, setCitiesLoading] = useState(false);
  const [citiesError, setCitiesError] = useState<string | null>(null);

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

  useEffect(() => {
    setMinPriceInput(filters.minPrice?.toString() ?? "");
    setMaxPriceInput(filters.maxPrice?.toString() ?? "");
  }, [filters.maxPrice, filters.minPrice]);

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
  const applyFilters = useCallback(
    (nextFilters: SearchFilters) => {
      setFilters(nextFilters);
      setSearch(nextFilters);
      router.push(buildResultsUrl(nextFilters));
    },
    [router, setSearch]
  );

  const updateFilters = useCallback(
    (updates: Partial<SearchFilters>) => {
      applyFilters({ ...filters, ...updates });
    },
    [applyFilters, filters]
  );

  const handleQuerySubmit = () => {
    const trimmedQuery = queryInput.trim();
    applyFilters({ ...filters, query: trimmedQuery });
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
        next.cityId = undefined;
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

  type FilterPill = {
    key: ActiveFilterKey | "brand" | "condition" | "material" | "sort" | "price";
    label: string;
    active: boolean;
    disabled?: boolean;
  };

  const filterPills: FilterPill[] = [
    { key: "category", label: "Catégorie", active: !!filters.categoryId },
    { key: "sizes", label: "Taille", active: (filters.sizes?.length ?? 0) > 0 },
    { key: "condition", label: "État", active: false, disabled: true },
    { key: "colors", label: "Couleur", active: (filters.colors?.length ?? 0) > 0 },
    {
      key: "price",
      label: "Prix",
      active: filters.minPrice !== undefined || filters.maxPrice !== undefined,
    },
    { key: "city", label: "Ville", active: !!filters.cityId },
    { key: "sort", label: "Classer par", active: false, disabled: true },
  ];

  const toggleDropdown = (key: ActiveFilterKey | "price") => {
    setActiveDropdown((current) => (current === key ? null : key));
  };

  useEffect(() => {
    setColorsLoading(true);
    setColorsError(null);

    listingsClient
      .fetchColors()
      .then((data: ColorOption[]) => {
        setColorOptions(data);
      })
      .catch(() => setColorsError("Impossible de charger les couleurs disponibles."))
      .finally(() => setColorsLoading(false));
  }, []);

  useEffect(() => {
    setCitiesLoading(true);
    setCitiesError(null);

    listingsClient
      .fetchCities()
      .then((data) => {
        setCityOptions(data);
      })
      .catch(() => setCitiesError("Impossible de charger les villes."))
      .finally(() => setCitiesLoading(false));
  }, []);

  useEffect(() => {
    if (!filters.categoryId) {
      setSizeOptions([]);
      if ((filters.sizes?.length ?? 0) > 0) {
        applyFilters({ ...filters, sizes: [] });
      }
      return;
    }

    setSizesLoading(true);
    setSizesError(null);

    listingsClient
      .fetchSizesForCategory(filters.categoryId)
      .then((list: string[]) => {
        setSizeOptions(list);
        const nextSizes = (filters.sizes ?? []).filter((size) =>
          list.includes(size)
        );
        if (nextSizes.length !== (filters.sizes ?? []).length) {
          applyFilters({ ...filters, sizes: nextSizes });
        }
      })
      .catch(() =>
        setSizesError("Impossible de charger les tailles pour cette catégorie.")
      )
      .finally(() => setSizesLoading(false));
  }, [applyFilters, filters, filters.categoryId, filters.sizes]);

  useEffect(() => {
    if (colorOptions.length === 0) return;

    const nextColors = (filters.colors ?? []).filter((color) =>
      colorOptions.some((option) => option.name === color)
    );
    if (nextColors.length !== (filters.colors ?? []).length) {
      applyFilters({ ...filters, colors: nextColors });
    }
  }, [applyFilters, colorOptions, filters, filters.colors]);

  const handleCategoryChange = (categoryId: number | null) => {
    updateFilters({ categoryId: categoryId ?? undefined });
  };

  const handleSizesChange = (sizes: string[]) => {
    updateFilters({ sizes });
  };

  const handleColorsChange = (colors: string[]) => {
    updateFilters({ colors });
  };

  const handleCityChange = (cityId: number | null) => {
    updateFilters({ cityId: cityId ?? undefined });
  };

  const handleMinPriceChange = (value: string) => {
    setMinPriceInput(value);
    const trimmed = value.trim();
    const parsed = trimmed ? Number(trimmed) : NaN;
    updateFilters({
      minPrice: Number.isFinite(parsed) ? parsed : undefined,
    });
  };

  const handleMaxPriceChange = (value: string) => {
    setMaxPriceInput(value);
    const trimmed = value.trim();
    const parsed = trimmed ? Number(trimmed) : NaN;
    updateFilters({
      maxPrice: Number.isFinite(parsed) ? parsed : undefined,
    });
  };

  return (
    <main className="bg-background text-foreground min-h-screen">

      <AppHeader />

      <section className="max-w-6xl mx-auto px-4 pt-10 pb-12 space-y-6">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold text-neutral-900">
            Résultats de recherche
          </h1>
        </div>

        <div className="bg-white border border-neutral-200 rounded-xl px-4 py-4 shadow-sm space-y-4">
          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            {filterPills.map((pill) => (
              <button
                key={pill.key}
                onClick={
                  !pill.disabled
                    ? () => toggleDropdown(pill.key as ActiveFilterKey | "price")
                    : undefined
                }
                disabled={pill.disabled}
className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold
  transition-colors duration-150
  focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#660033]/30
  ${
    pill.active
      ? "border-[#660033] bg-[#F7E6ED] text-[#660033]"
      : "border-neutral-300 bg-white text-neutral-700 hover:border-[#660033] hover:text-[#660033]"
  }
  ${pill.disabled ? "opacity-50 cursor-not-allowed" : "cursor-pointer"}
`}

              >
                <span>{pill.label}</span>
                <span className="text-neutral-400">⌄</span>
              </button>
            ))}
          </div>

          {activeDropdown === "category" && (
            <div className="rounded-lg border border-neutral-200 bg-white p-4">
              <p className="text-sm font-semibold mb-1">Catégorie</p>
              <CategoryTreePicker
                value={filters.categoryId ?? null}
                onChange={handleCategoryChange}
                placeholder="Toutes les catégories"
              />
            </div>
          )}

          {activeDropdown === "sizes" && (
            <div className="rounded-lg border border-neutral-200 bg-white p-4">
              <p className="text-sm font-semibold mb-1">Tailles</p>
              {!filters.categoryId ? (
                <p className="text-xs text-neutral-500">
                  Sélectionnez une catégorie pour afficher les tailles.
                </p>
              ) : sizesLoading ? (
                <p className="text-xs text-neutral-500">
                  Chargement des tailles...
                </p>
              ) : sizesError ? (
                <p className="text-xs text-red-600">{sizesError}</p>
              ) : sizeOptions.length === 0 ? (
                <p className="text-xs text-neutral-500">
                  Aucune taille pour cette catégorie.
                </p>
              ) : (
                <SizeMultiSelect
                  options={sizeOptions}
                  value={filters.sizes ?? []}
                  onChange={handleSizesChange}
                  placeholder="Toutes"
                />
              )}
            </div>
          )}

          {activeDropdown === "colors" && (
            <div className="rounded-lg border border-neutral-200 bg-white p-4">
              <p className="text-sm font-semibold mb-1">Couleurs</p>
              {colorsLoading ? (
                <p className="text-xs text-neutral-500">
                  Chargement des couleurs...
                </p>
              ) : colorsError ? (
                <p className="text-xs text-red-600">{colorsError}</p>
              ) : colorOptions.length === 0 ? (
                <p className="text-xs text-neutral-500">
                  Aucune couleur disponible.
                </p>
              ) : (
                <ColorMultiSelect
                  options={colorOptions}
                  value={filters.colors ?? []}
                  onChange={handleColorsChange}
                  placeholder="Toutes"
                />
              )}
            </div>
          )}

          {activeDropdown === "price" && (
            <div className="rounded-lg border border-neutral-200 bg-white p-4">
              <p className="text-sm font-semibold mb-1">Budget</p>
              <div className="grid grid-cols-2 gap-3">
                <input
                  className="w-full border border-neutral-300 rounded-md px-3 py-2 text-sm bg-white"
                  placeholder="Min"
                  value={minPriceInput}
                  onChange={(e) => handleMinPriceChange(e.target.value)}
                  inputMode="decimal"
                />

                <input
                  className="w-full border border-neutral-300 rounded-md px-3 py-2 text-sm bg-white"
                  placeholder="Max"
                  value={maxPriceInput}
                  onChange={(e) => handleMaxPriceChange(e.target.value)}
                  inputMode="decimal"
                />
              </div>
            </div>
          )}

          {activeDropdown === "city" && (
            <div className="rounded-lg border border-neutral-200 bg-white p-4">
              <p className="text-sm font-semibold mb-1">Ville</p>
              <select
                className="w-full pr-3 py-2 rounded-md border border-neutral-300 bg-white text-sm"
                value={filters.cityId ?? ""}
                onChange={(e) => {
                  const value = e.target.value;
                  handleCityChange(value ? Number(value) : null);
                }}
                disabled={citiesLoading}
              >
                <option value="">Toutes les villes</option>
                {cityOptions.map((option) => (
                  <option key={option.id} value={option.id}>
                    {option.name}
                  </option>
                ))}
              </select>
              {citiesLoading && (
                <p className="text-xs text-neutral-500">Chargement des villes...</p>
              )}
              {citiesError && (
                <p className="text-xs text-red-600">{citiesError}</p>
              )}
            </div>
          )}

          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
            <div className="flex-1 min-w-0">
              <ActiveFiltersSummary filters={filters} onRemove={handleRemoveFilter} />
            </div>

            <div className="flex items-center gap-3">

              <button
                onClick={handleQuerySubmit}
                className="px-4 py-2 text-sm font-semibold text-white bg-[#660033] rounded-sm hover:bg-[#520026] transition"
              >
                Mettre à jour
              </button>
              <button
                onClick={handleClearFilters}
                className="text-sm font-semibold text-[#660033] hover:underline whitespace-nowrap"
              >
                Effacer les filtres
              </button>
            </div>
          </div>
        </div>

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
