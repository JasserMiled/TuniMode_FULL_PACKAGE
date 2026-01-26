import { useEffect, useState } from "react";
import { listingsClient } from "@/src/services/listingsClient";
import type { CategoryCrumb } from "@/src/listing-detail/domain/categoryTrail";
import { findCategoryPath } from "@/src/listing-detail/domain/categoryTrail";

export const useCategoryTrail = (
  categoryId: number | null | undefined,
  categoryName: string | null | undefined
) => {
  const [categoryTrail, setCategoryTrail] = useState<CategoryCrumb[]>([]);

  useEffect(() => {
    let ignore = false;

    if (categoryId == null) {
      setCategoryTrail(categoryName ? [{ id: null, name: categoryName }] : []);
      return () => {};
    }

    const loadTrail = async () => {
      try {
        const categories = await listingsClient.fetchCategoryTree();
        if (ignore) return;
        const path = findCategoryPath(categories, categoryId);
        if (path?.length) {
          setCategoryTrail(path);
        } else if (categoryName) {
          setCategoryTrail([{ id: null, name: categoryName }]);
        } else {
          setCategoryTrail([]);
        }
      } catch {
        if (ignore) return;
        setCategoryTrail(categoryName ? [{ id: null, name: categoryName }] : []);
      }
    };

    void loadTrail();

    return () => {
      ignore = true;
    };
  }, [categoryId, categoryName]);

  return categoryTrail;
};
