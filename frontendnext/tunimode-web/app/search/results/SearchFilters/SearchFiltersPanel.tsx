"use client";

import { memo, useCallback, useEffect, useMemo, useState } from "react";
import ActiveFiltersSummary, {
  type ActiveFilterKey,
} from "@/src/search/components/ActiveFilters/ActiveFiltersSummary";
import type { SearchFilters } from "@/src/context/SearchContext";
import type { CityOption } from "@/src/services/listingsClient";
import type { Color } from "@/src/models/Color";
import FilterPills from "./FilterPills";
import CategoryFilter from "./CategoryFilter";
import SizeFilter from "./SizeFilter";
import ColorFilter from "./ColorFilter";
import PriceFilter from "./PriceFilter";
import CityFilter from "./CityFilter";
import type { FilterPill } from "../domain/pills";
import type { FilterKey } from "../domain/filters";
import { useFilterDropdown } from "./hooks";

type SearchFiltersPanelProps = {
  filters: SearchFilters;
  pills: FilterPill[];
  colorOptions: Color[];
  sizeOptions: string[];
  cityOptions: CityOption[];
  colorsLoading: boolean;
  colorsError: string | null;
  sizesLoading: boolean;
  sizesError: string | null;
  citiesLoading: boolean;
  citiesError: string | null;
  onUpdateFilters: (updates: Partial<SearchFilters>) => void;
  onApply: () => void;
  onClear: () => void;
  onRemoveFilter: (key: FilterKey) => void;
};

const parsePrice = (value: string) => {
  const trimmed = value.trim();
  const parsed = trimmed ? Number(trimmed) : NaN;
  return Number.isFinite(parsed) ? parsed : undefined;
};

const SearchFiltersPanel = ({
  filters,
  pills,
  colorOptions,
  sizeOptions,
  cityOptions,
  colorsLoading,
  colorsError,
  sizesLoading,
  sizesError,
  citiesLoading,
  citiesError,
  onUpdateFilters,
  onApply,
  onClear,
  onRemoveFilter,
}: SearchFiltersPanelProps) => {
  const { activeDropdown, toggleDropdown } = useFilterDropdown();
  const [minPriceInput, setMinPriceInput] = useState(
    filters.minPrice?.toString() ?? ""
  );
  const [maxPriceInput, setMaxPriceInput] = useState(
    filters.maxPrice?.toString() ?? ""
  );

  useEffect(() => {
    setMinPriceInput(filters.minPrice?.toString() ?? "");
    setMaxPriceInput(filters.maxPrice?.toString() ?? "");
  }, [filters.maxPrice, filters.minPrice]);

  const handleMinPriceChange = useCallback(
    (value: string) => {
      setMinPriceInput(value);
      onUpdateFilters({ minPrice: parsePrice(value) });
    },
    [onUpdateFilters]
  );

  const handleMaxPriceChange = useCallback(
    (value: string) => {
      setMaxPriceInput(value);
      onUpdateFilters({ maxPrice: parsePrice(value) });
    },
    [onUpdateFilters]
  );

  const handleRemoveFilter = useCallback(
    (key: ActiveFilterKey) => {
      onRemoveFilter(key);
    },
    [onRemoveFilter]
  );

  const sizeHelperText = useMemo(() => {
    if (!filters.categoryId) {
      return "Sélectionnez une catégorie pour afficher les tailles.";
    }
    if (sizesLoading) {
      return "Chargement des tailles...";
    }
    if (!sizesError && sizeOptions.length === 0) {
      return "Aucune taille pour cette catégorie.";
    }
    return null;
  }, [filters.categoryId, sizesLoading, sizesError, sizeOptions.length]);

  const colorHelperText = useMemo(() => {
    if (colorsLoading) {
      return "Chargement des couleurs...";
    }
    if (!colorsError && colorOptions.length === 0) {
      return "Aucune couleur disponible.";
    }
    return null;
  }, [colorsLoading, colorsError, colorOptions.length]);

  const cityHelperText = useMemo(() => {
    if (citiesLoading) {
      return "Chargement des villes...";
    }
    return null;
  }, [citiesLoading]);

  return (
    <div className="bg-white border border-neutral-200 rounded-xl px-4 py-4 shadow-sm space-y-4">
      <FilterPills pills={pills} activeKey={activeDropdown} onToggle={toggleDropdown} />

      {activeDropdown === "category" && (
        <div className="rounded-lg border border-neutral-200 bg-white p-4">
          <p className="text-sm font-semibold mb-1">Catégorie</p>
          <CategoryFilter
            value={filters.categoryId ?? null}
            onChange={(value) => onUpdateFilters({ categoryId: value ?? undefined })}
            autoOpen
          />
        </div>
      )}

      {activeDropdown === "sizes" && (
        <div className="rounded-lg border border-neutral-200 bg-white p-4">
          <p className="text-sm font-semibold mb-1">Tailles</p>
          <SizeFilter
            options={sizeOptions}
            value={filters.sizes ?? []}
            onChange={(sizes) => onUpdateFilters({ sizes })}
            helperText={sizeHelperText}
            errorText={sizesError}
            autoOpen
          />
        </div>
      )}

      {activeDropdown === "colors" && (
        <div className="rounded-lg border border-neutral-200 bg-white p-4">
          <p className="text-sm font-semibold mb-1">Couleurs</p>
          <ColorFilter
            options={colorOptions}
            value={filters.colors ?? []}
            onChange={(colors) => onUpdateFilters({ colors })}
            helperText={colorHelperText}
            errorText={colorsError}
            autoOpen
          />
        </div>
      )}

      {activeDropdown === "price" && (
        <div className="rounded-lg border border-neutral-200 bg-white p-4">
          <p className="text-sm font-semibold mb-1">Budget</p>
          <PriceFilter
            minValue={minPriceInput}
            maxValue={maxPriceInput}
            onMinChange={handleMinPriceChange}
            onMaxChange={handleMaxPriceChange}
          />
        </div>
      )}

      {activeDropdown === "city" && (
        <div className="rounded-lg border border-neutral-200 bg-white p-4">
          <p className="text-sm font-semibold mb-1">Ville</p>
          <CityFilter
            value={filters.cityId ?? null}
            options={cityOptions}
            onChange={(value) => onUpdateFilters({ cityId: value ?? undefined })}
            disabled={citiesLoading}
            helperText={cityHelperText}
            errorText={citiesError}
          />
        </div>
      )}

      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
        <div className="flex-1 min-w-0">
          <ActiveFiltersSummary
            filters={filters}
            colorOptions={colorOptions}
            onRemove={handleRemoveFilter}
          />
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={onApply}
            className="px-4 py-2 text-sm font-semibold text-white bg-[#660033] rounded-sm hover:bg-[#520026] transition"
            type="button"
          >
            Mettre à jour
          </button>
          <button
            onClick={onClear}
            className="text-sm font-semibold text-[#660033] hover:underline whitespace-nowrap"
            type="button"
          >
            Effacer les filtres
          </button>
        </div>
      </div>
    </div>
  );
};

export default memo(SearchFiltersPanel);
