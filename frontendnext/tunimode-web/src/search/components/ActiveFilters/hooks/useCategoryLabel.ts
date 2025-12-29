"use client";

import { useEffect, useState } from "react";

import type { Category } from "@/src/models/Category";
import { listingsClient } from "@/src/services/listingsClient";
import { findCategoryName } from "../domain/filterLabels";

const categoryTreeCache: { data: Category[] | null; promise: Promise<Category[]> | null } = {
  data: null,
  promise: null,
};

const loadCategoryTree = async (): Promise<Category[]> => {
  if (categoryTreeCache.data) return categoryTreeCache.data;
  if (categoryTreeCache.promise) return categoryTreeCache.promise;

  categoryTreeCache.promise = listingsClient
    .fetchCategoryTree()
    .then((categories) => {
      categoryTreeCache.data = categories;
      return categories;
    })
    .catch((error) => {
      categoryTreeCache.promise = null;
      throw error;
    });

  return categoryTreeCache.promise;
};

export type CategoryLabelState = {
  value: string | null;
  loading: boolean;
  error: string | null;
};

export const useCategoryLabel = (categoryId?: number | null): CategoryLabelState => {
  const [value, setValue] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let ignore = false;

    if (categoryId === undefined || categoryId === null) {
      setValue(null);
      setError(null);
      setLoading(false);
      return () => {};
    }

    const loadCategory = async () => {
      setLoading(true);
      setError(null);

      try {
        const categories = await loadCategoryTree();
        if (ignore) return;
        const name = findCategoryName(categories, categoryId);
        setValue(name ?? `Catégorie #${categoryId}`);
      } catch (e: any) {
        if (ignore) return;
        const message = e?.message ?? "Catégorie inconnue";
        setError(message);
        setValue(`Catégorie #${categoryId}`);
      } finally {
        if (!ignore) setLoading(false);
      }
    };

    loadCategory();

    return () => {
      ignore = true;
    };
  }, [categoryId]);

  return { value, loading, error };
};
