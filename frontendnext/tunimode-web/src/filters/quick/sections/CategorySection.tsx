"use client";

import { useMemo } from "react";
import { useCategoryTree } from "@/src/hooks/useCategoryTree";
import type { Category } from "@/src/components/CategoryTreePicker";

type CategorySectionProps = {
  value: number | null;
  onChange: (value: number | null) => void;
};

export default function CategorySection({
  value,
  onChange,
}: CategorySectionProps) {
  const { categories, loading } = useCategoryTree();

  const flattenedCategories = useMemo(() => {
    const items: Array<{ id: number; label: string }> = [];
    const walk = (nodes: Category[], trail: string[] = []) => {
      nodes.forEach((node) => {
        const nextTrail = [...trail, node.name];
        items.push({ id: node.id, label: nextTrail.join(" › ") });
        if (node.children?.length) {
          walk(node.children, nextTrail);
        }
      });
    };
    walk(categories);
    return items;
  }, [categories]);

  return (
    <section className="relative">
      <p className="text-sm font-semibold mb-1">Catégorie</p>
      <select
        className="w-full border border-neutral-300 rounded-md px-3 py-2 text-sm bg-white"
        value={value === null ? "" : String(value)}
        onChange={(event) => {
          const selected = event.target.value;
          if (!selected) {
            onChange(null);
          } else {
            onChange(Number(selected));
          }
        }}
        disabled={loading}
      >
        <option value="">Toutes les catégories</option>
        {flattenedCategories.map((category) => (
          <option key={category.id} value={category.id}>
            {category.label}
          </option>
        ))}
      </select>
      {loading && (
        <p className="text-xs text-neutral-500">Chargement des catégories...</p>
      )}
    </section>
  );
}
