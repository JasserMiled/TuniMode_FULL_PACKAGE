"use client";

import type { SearchFilters } from "@/src/context/SearchContext";
import type { Color } from "@/src/models/Color";
import type { ActiveFilterKey } from "./domain/filterLabels";
import ActiveFilterChip from "./ActiveFilterChip";
import { useActiveFilters } from "./hooks/useActiveFilters";

export type { ActiveFilterKey } from "./domain/filterLabels";

type ActiveFiltersSummaryProps = {
  filters: SearchFilters;
  colorOptions?: Color[];
  onRemove?: (key: ActiveFilterKey) => void;
};

export default function ActiveFiltersSummary({
  filters,
  colorOptions = [],
  onRemove,
}: ActiveFiltersSummaryProps) {
  const activeFilters = useActiveFilters(filters, colorOptions);

  if (activeFilters.length === 0) {
    return <p className="text-sm text-neutral-500">Aucun filtre appliqué.</p>;
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      {activeFilters.map((filter) => (
        <ActiveFilterChip key={filter.key} filter={filter} onRemove={onRemove} />
      ))}
    </div>
  );
}
