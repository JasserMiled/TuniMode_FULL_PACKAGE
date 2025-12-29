"use client";

import { memo } from "react";

type SearchHeaderProps = {
  query?: string;
};

const SearchHeader = ({ query }: SearchHeaderProps) => {
  const trimmedQuery = query?.trim();
  const subtitle = trimmedQuery
    ? `Résultats pour "${trimmedQuery}"`
    : "Parcourez les annonces disponibles.";

  return (
    <div className="space-y-1">
      <h1 className="text-2xl font-bold text-neutral-900">Résultats de recherche</h1>
      <p className="text-sm text-neutral-500">{subtitle}</p>
    </div>
  );
};

export default memo(SearchHeader);
