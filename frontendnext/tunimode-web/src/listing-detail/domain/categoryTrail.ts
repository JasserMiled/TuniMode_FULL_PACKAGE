import type { Category } from "@/src/models/Category";

export type CategoryCrumb = {
  id: number | null;
  name: string;
};

export const matchesCategoryId = (value: number | string, targetId: number) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed === targetId;
};

export const findCategoryPath = (
  tree: Category[],
  targetId: number,
  trail: CategoryCrumb[] = []
): CategoryCrumb[] | null => {
  for (const category of tree) {
    const nextTrail = [...trail, { id: category.id, name: category.name }];
    if (matchesCategoryId(category.id, targetId)) return nextTrail;
    const childPath = findCategoryPath(
      category.children ?? [],
      targetId,
      nextTrail
    );
    if (childPath) return childPath;
  }
  return null;
};
