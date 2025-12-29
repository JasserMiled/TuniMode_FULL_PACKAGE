"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { useRouter, useSearchParams } from "next/navigation";

import { useSearch } from "@/src/context/SearchContext";
import { buildResultsUrl } from "@/src/utils/searchFilters";
import { buildSearchFilters } from "@/src/components/AppHeader/domain/header";

export const useHeaderSearch = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { lastSearch, setSearch } = useSearch();

  const urlQuery = searchParams.get("q") ?? "";
  const lastUrlQueryRef = useRef(urlQuery);
  const [query, setQuery] = useState(urlQuery || lastSearch.query || "");

  useEffect(() => {
    if (lastUrlQueryRef.current !== urlQuery) {
      lastUrlQueryRef.current = urlQuery;
      setQuery(urlQuery);
    }
  }, [urlQuery]);

  const handleSearch = useCallback(() => {
    const trimmed = query.trim();
    if (!trimmed) return;

    const filters = buildSearchFilters(trimmed, lastSearch);
    setSearch(filters);
    router.push(buildResultsUrl(filters));
  }, [query, lastSearch, setSearch, router]);

  return {
    query,
    setQuery,
    handleSearch,
  };
};
