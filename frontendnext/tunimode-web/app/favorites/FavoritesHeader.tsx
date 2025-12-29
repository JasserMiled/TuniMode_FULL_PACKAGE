"use client";

import { memo } from "react";

type FavoritesHeaderProps = {
  errorMessage?: string | null;
};

const FavoritesHeaderComponent = ({ errorMessage }: FavoritesHeaderProps) => {
  return (
    <div className="mb-6">
      <h1 className="text-2xl font-semibold">Mes favoris</h1>
      {errorMessage ? (
        <p className="text-red-600 mt-4">{errorMessage}</p>
      ) : null}
    </div>
  );
};

export const FavoritesHeader = memo(FavoritesHeaderComponent);
