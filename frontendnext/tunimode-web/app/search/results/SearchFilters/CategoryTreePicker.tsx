"use client";

import { useEffect, useRef, useState } from "react";
import { listingsClient } from "@/src/services/listingsClient";

export type Category = {
  id: number;
  name: string;
  children?: Category[];
};

type Props = {
  value: number | null;
  onChange: (id: number | null) => void;
};

export default function CategoryTreePicker({ value, onChange }: Props) {
  const [categories, setCategories] = useState<Category[]>([]);
  const [categoryPath, setCategoryPath] = useState<Category[]>([]);
  const categoryRef = useRef<HTMLDivElement | null>(null);

  // Charger catégories
  useEffect(() => {
    if (categories.length > 0) return;
    listingsClient.fetchCategoryTree().then(setCategories);
  }, [categories.length]);

  // Trouver le chemin (pour sync si value existe)
  const findCategoryPath = (
    nodes: Category[],
    targetId: number,
    trail: Category[] = []
  ): Category[] | null => {
    for (const node of nodes) {
      if (node.id === targetId) return [...trail, node];
      if (node.children?.length) {
        const found = findCategoryPath(node.children, targetId, [...trail, node]);
        if (found) return found;
      }
    }
    return null;
  };

  useEffect(() => {
    if (!value) {
      setCategoryPath([]);
      return;
    }
    const path = findCategoryPath(categories, value);
    setCategoryPath(path ?? []);
  }, [value, categories]);

  // Click outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (categoryRef.current && !categoryRef.current.contains(e.target as Node)) {
        onChange(value); // laisse le parent fermer le dropdown
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () =>
      document.removeEventListener("mousedown", handleClickOutside);
  }, [onChange, value]);

  const currentCategories =
    categoryPath.length === 0
      ? categories
      : categoryPath.at(-1)?.children ?? [];

  return (
    <section
      ref={categoryRef}
      className="w-72 bg-white border border-neutral-200 rounded-xl shadow-xl max-h-[420px] overflow-y-auto"
    >
      {/* Header seulement si on est dans une catégorie */}
      {categoryPath.length > 0 && (
        <div className="flex items-center gap-2 px-4 py-3 border-b text-sm font-semibold">
          <button
            onClick={() => {
              const p = categoryPath.slice(0, -1);
              setCategoryPath(p);
            }}
            className="text-[#660033] text-xl font-bold"
          >
            ←
          </button>
          <span>{categoryPath.at(-1)?.name}</span>
        </div>
      )}

      {/* Tous */}
      <button
        className="w-full flex items-center justify-between px-4 py-3 text-sm hover:bg-neutral-100"
        onClick={() => {
          onChange(categoryPath.at(-1)?.id ?? null);
        }}
      >
        <span>Tous</span>
        <span className="w-4 h-4 rounded-full border border-neutral-400" />
      </button>

      {/* Liste */}
      {currentCategories.map(cat => (
        <button
          key={cat.id}
          className="w-full flex items-center justify-between px-4 py-3 text-sm hover:bg-neutral-100"
          onClick={() => {
            if (cat.children?.length) {
              setCategoryPath(p => [...p, cat]);
            } else {
              onChange(cat.id);
            }
          }}
        >
          <span>{cat.name}</span>
          {cat.children?.length ? (
            <span className="text-neutral-400 text-lg">›</span>
          ) : (
            <span className="w-4 h-4 rounded-full border border-neutral-400" />
          )}
        </button>
      ))}
    </section>
  );
}
