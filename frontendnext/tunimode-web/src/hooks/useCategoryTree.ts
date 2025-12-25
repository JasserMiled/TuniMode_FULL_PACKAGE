// src/hooks/useCategoryTree.ts
import { useEffect, useState } from "react";
import { listingsClient } from "@/src/services/listingsClient";
import type { Category } from "@/src/components/CategoryTreePicker";

export function useCategoryTree() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    listingsClient.fetchCategoryTree()
      .then(setCategories)
      .finally(() => setLoading(false));
  }, []);

  return { categories, loading };
}
