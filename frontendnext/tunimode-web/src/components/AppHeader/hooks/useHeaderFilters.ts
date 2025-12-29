"use client";

import { useCallback, useMemo } from "react";

import { useRouter } from "next/navigation";

import { useSearch } from "@/src/context/SearchContext";
import type { QuickFiltersSelection } from "@/src/filters/quick/domain/quickFilters";
import { buildResultsUrl } from "@/src/utils/searchFilters";
import {
  buildSearchFilters,
  normalizeQuickFilters,
} from "@/src/components/AppHeader/domain/header";

type UseHeaderFiltersArgs = {
  query: string;
};

export const useHeaderFilters = ({ query }: UseHeaderFiltersArgs) => {
  const router = useRouter();
  const { lastSearch, setSearch } = useSearch();

  const lastFilters = useMemo(
    () => normalizeQuickFilters(lastSearch),
    [lastSearch]
  );

  const onApplyFilters = useCallback(
    (selection: QuickFiltersSelection) => {
      const filters = buildSearchFilters(query, lastSearch, selection);
      setSearch(filters);
      router.push(buildResultsUrl(filters));
    },
    [query, lastSearch, setSearch, router]
  );

  const onResetFilters = useCallback(() => {
    const filters = buildSearchFilters(query, lastSearch);
    setSearch(filters);
  }, [query, lastSearch, setSearch]);

  return {
    lastFilters,
    onApplyFilters,
    onResetFilters,
  };
};
