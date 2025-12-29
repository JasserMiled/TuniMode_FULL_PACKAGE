"use client";

import { useCallback } from "react";
import { useRouter } from "next/navigation";
import type { SearchFilters } from "@/src/context/SearchContext";
import { buildResultsUrl } from "../domain/filters";

export const useSearchRouting = () => {
  const router = useRouter();

  const pushFilters = useCallback(
    (filters: SearchFilters) => {
      router.push(buildResultsUrl(filters));
    },
    [router]
  );

  return { pushFilters };
};
