"use client";

import { useEffect, useMemo, useState } from "react";

import { SearchFilters } from "@/src/context/SearchContext";
import { Category } from "@/src/models/Category";
import { listingsClient } from "@/src/services/listingsClient";
import { sanitizeList, sanitizeText } from "@/src/utils/sanitize";

const findCategoryName = (tree: Category[], targetId: number): string | null => {
  for (const category of tree) {
    if (category.id === targetId) return category.name;
    const childName = findCategoryName(category.children ?? [], targetId);
    if (childName) return childName;
  }
  return null;
};

const formatPriceRange = (minPrice?: number, maxPrice?: number) => {
  if (minPrice !== undefined && maxPrice !== undefined) {
    return `${minPrice} – ${maxPrice} DT`;
  }
  if (minPrice !== undefined) return `≥ ${minPrice} DT`;
  if (maxPrice !== undefined) return `≤ ${maxPrice} DT`;
  return null;
};

const formatBoolean = (value: boolean | undefined) => {
  if (value === undefined) return null;
  return value ? "Disponible" : "Non disponible";
};

export type ActiveFilterKey =
  | "query"
  | "city"
  | "price"
  | "category"
  | "sizes"
  | "colors"
  | "delivery"
  | "gender";

type ActiveFiltersSummaryProps = {
  filters: SearchFilters;
  onRemove?: (key: ActiveFilterKey) => void;
};

export default function ActiveFiltersSummary({ filters, onRemove }: ActiveFiltersSummaryProps) {
  const [categoryName, setCategoryName] = useState<string | null>(null);
  const [categoryLoading, setCategoryLoading] = useState(false);
  const [categoryError, setCategoryError] = useState<string | null>(null);
  const [cityName, setCityName] = useState<string | null>(null);
  const [cityLoading, setCityLoading] = useState(false);
  const [cityError, setCityError] = useState<string | null>(null);

  useEffect(() => {
    let ignore = false;
    const categoryId = filters.categoryId;

    if (categoryId === undefined || categoryId === null) {
      setCategoryName(null);
      setCategoryError(null);
      setCategoryLoading(false);
      return () => {};
    }

    const loadCategory = async () => {
      setCategoryLoading(true);
      setCategoryError(null);

      try {
        const categories = await listingsClient.fetchCategoryTree();
        if (ignore) return;
        const name = findCategoryName(categories, categoryId);
        setCategoryName(name ?? `Catégorie #${categoryId}`);
      } catch (e: any) {
        if (ignore) return;
        setCategoryError(e?.message ?? "Catégorie inconnue");
        setCategoryName(`Catégorie #${categoryId}`);
      } finally {
        if (!ignore) setCategoryLoading(false);
      }
    };

    loadCategory();

    return () => {
      ignore = true;
    };
  }, [filters.categoryId]);

  useEffect(() => {
    let ignore = false;
    const cityId = filters.cityId;

    if (cityId === undefined || cityId === null) {
      setCityName(null);
      setCityError(null);
      setCityLoading(false);
      return () => {};
    }

    const loadCity = async () => {
      setCityLoading(true);
      setCityError(null);

      try {
        const cities = await listingsClient.fetchCities();
        if (ignore) return;
        const found = cities.find((city) => city.id === cityId);
        setCityName(found?.name ?? `Ville #${cityId}`);
      } catch (e: any) {
        if (ignore) return;
        setCityError(e?.message ?? "Ville inconnue");
        setCityName(`Ville #${cityId}`);
      } finally {
        if (!ignore) setCityLoading(false);
      }
    };

    loadCity();

    return () => {
      ignore = true;
    };
  }, [filters.cityId]);

  const activeFilters = useMemo(() => {
    const list: Array<{ key: ActiveFilterKey; label: string; value: string }> = [];

    const trimmedQuery = filters.query?.trim();
    if (trimmedQuery) list.push({ key: "query", label: "Recherche", value: trimmedQuery });

    if (filters.cityId !== undefined && filters.cityId !== null) {
      const value = cityLoading
        ? "Chargement..."
        : cityError ?? cityName ?? `Ville #${filters.cityId}`;
      list.push({ key: "city", label: "Ville", value });
    }

    const price = formatPriceRange(filters.minPrice, filters.maxPrice);
    if (price) list.push({ key: "price", label: "Prix", value: price });

    if (filters.categoryId !== undefined && filters.categoryId !== null) {
      const value = categoryLoading
        ? "Chargement..."
        : categoryError ?? categoryName ?? `Catégorie #${filters.categoryId}`;
      list.push({ key: "category", label: "Catégorie", value });
    }

    if (filters.sizes?.length) {
      list.push({ key: "sizes", label: "Tailles", value: sanitizeList(filters.sizes) });
    }

    if (filters.colors?.length) {
      list.push({ key: "colors", label: "Couleurs", value: sanitizeList(filters.colors) });
    }

    const delivery = formatBoolean(filters.deliveryAvailable);
    if (delivery) list.push({ key: "delivery", label: "Livraison", value: delivery });

    if (filters.gender) {
      list.push({ key: "gender", label: "Genre", value: sanitizeText(filters.gender) });
    }

    return list.map((item) => ({
      ...item,
      value: sanitizeText(item.value),
    }));
  }, [
    categoryError,
    categoryLoading,
    categoryName,
    filters.categoryId,
    filters.cityId,
    cityError,
    cityLoading,
    cityName,
    filters.colors,
    filters.deliveryAvailable,
    filters.gender,
    filters.maxPrice,
    filters.minPrice,
    filters.query,
    filters.sizes,
  ]);

  if (activeFilters.length === 0) {
    return <p className="text-sm text-neutral-500">Aucun filtre appliqué.</p>;
  }

 return (
  <div className="flex flex-wrap items-center gap-2">
    {activeFilters.map((filter) => (
      <span
        key={filter.key}
        className="
          inline-flex items-center gap-2 rounded-full
          border border-[#660033]
          bg-[#F7E6ED]
          px-3 py-1.5 text-sm font-semibold
          text-[#660033]
          shadow-sm
          transition-colors duration-150
        "
      >
        <span>{filter.value}</span>

        {onRemove ? (
          <button
            onClick={() => onRemove(filter.key)}
            className="
              ml-1
              text-[#660033]
              hover:text-[#520026]
              transition-colors
              focus-visible:outline-none
              focus-visible:ring-2 focus-visible:ring-[#660033]/30
            "
            aria-label={`Supprimer le filtre ${filter.label}`}
          >
            ✕
          </button>
        ) : null}
      </span>
    ))}
  </div>
);

}
