"use client";

import { memo } from "react";
import ListingsGrid from "@/src/components/ListingsGrid";
import type { Listing } from "@/src/models/Listing";

type SearchResultsProps = {
  results: Listing[];
  loading: boolean;
  error: string | null;
};

const SearchResults = ({ results, loading, error }: SearchResultsProps) => {
  if (loading) {
    return <div className="py-6 text-neutral-600">Chargement...</div>;
  }

  if (error) {
    return <div className="py-6 text-red-600">{error}</div>;
  }

  if (results.length === 0) {
    return <p className="text-neutral-500 py-6">Aucun résultat trouvé.</p>;
  }

  return (
    <ListingsGrid
      listings={results}
      columns={{ base: 2, sm: 3, md: 4, lg: 5 }}
      rows={{ base: 2, sm: 2, md: 2, lg: 2 }}
    />
  );
};

export default memo(SearchResults);
