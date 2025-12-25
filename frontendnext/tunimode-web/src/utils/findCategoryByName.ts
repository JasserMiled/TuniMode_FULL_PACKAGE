// src/utils/findCategoryByName.ts
import type { Category } from "@/src/components/CategoryTreePicker";

export function findCategoryIdByName(
  nodes: Category[],
  name: string
): number | null {
  const target = name.trim().toLowerCase();

  for (const node of nodes) {
    if (node.name.toLowerCase() === target) return node.id;
    if (node.children?.length) {
      const found = findCategoryIdByName(node.children, name);
      if (found) return found;
    }
  }
  return null;
}
