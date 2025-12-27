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
  placeholder?: string;
  open?: boolean;
  showTrigger?: boolean;
};

export default function CategoryTreePicker({
  value,
  onChange,
  placeholder = "Toutes les catégories",
  open,
  showTrigger = true,
}: Props) {
  const [categories, setCategories] = useState<Category[]>([]);
  const isControlledOpen = open !== undefined;
  const [categoryOpen, setCategoryOpen] = useState(open ?? false);
  const [categoryPath, setCategoryPath] = useState<Category[]>([]);
  const categoryRef = useRef<HTMLDivElement | null>(null);

  // charger catégories
  useEffect(() => {
    if (categories.length > 0) return;
    listingsClient.fetchCategoryTree().then(setCategories);
  }, [categories.length]);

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

  // sync breadcrumb depuis value
  useEffect(() => {
    if (!value) {
      setCategoryPath([]);
      return;
    }
    const path = findCategoryPath(categories, value);
    setCategoryPath(path ?? []);
  }, [value, categories]);

  // click outside
  useEffect(() => {
    if (!categoryOpen || isControlledOpen || !showTrigger) return;

    const handleClickOutside = (e: MouseEvent) => {
      if (categoryRef.current && !categoryRef.current.contains(e.target as Node)) {
        setCategoryOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () =>
      document.removeEventListener("mousedown", handleClickOutside);
  }, [categoryOpen, isControlledOpen, showTrigger]);

  useEffect(() => {
    if (!isControlledOpen) return;
    setCategoryOpen(open ?? false);
  }, [isControlledOpen, open]);

  const dropdownClassName = showTrigger
    ? "absolute z-50 mt-1 w-full bg-white border border-neutral-300 rounded-md shadow-lg max-h-64 overflow-y-auto"
    : "relative z-50 w-full bg-white border border-neutral-300 rounded-md shadow-lg max-h-64 overflow-y-auto";

  return (
    <section ref={categoryRef} className="relative">
      {/* Champ fermé */}
      {showTrigger && (
        <button
          type="button"
          onClick={() => {
            if (isControlledOpen) return;
            setCategoryOpen(v => !v);
          }}
          className="w-full border border-neutral-300 rounded-md px-3 py-2 text-sm bg-white flex justify-between items-center"
        >
          <span className="truncate">
            {categoryPath.length === 0
              ? placeholder
              : categoryPath.map(c => c.name).join(" › ")}
          </span>
          <span className="text-neutral-400">▾</span>
        </button>
      )}

      {/* Dropdown */}
      {categoryOpen && (
        <div className={dropdownClassName}>

          {/* Header */}
          <div className="flex items-center gap-2 px-3 py-2 border-b text-sm font-medium">
            {categoryPath.length > 0 && (
              <button
                onClick={() => {
                  const p = categoryPath.slice(0, -1);
                  setCategoryPath(p);
                  onChange(p.at(-1)?.id ?? null);
                }}
                className="text-[#660033] text-xl font-bold"
              >
                ←
              </button>
            )}
            <span>{categoryPath.at(-1)?.name ?? "Catégories"}</span>
          </div>

          {/* Tous */}
          <button
            className="w-full flex items-center justify-between px-3 py-2 text-sm hover:bg-neutral-100"
            onClick={() => {
              onChange(categoryPath.at(-1)?.id ?? null);
              setCategoryOpen(false);
            }}
          >
            <span>Tous</span>
            <span className="w-4 h-4 rounded-full border border-neutral-400" />
          </button>

          {/* Liste */}
          {(categoryPath.length === 0
            ? categories
            : categoryPath.at(-1)?.children ?? []
          ).map(cat => (
            <button
              key={cat.id}
              className="w-full flex items-center justify-between px-3 py-2 text-sm hover:bg-neutral-100"
              onClick={() => {
                onChange(cat.id);
                if (cat.children?.length) {
                  setCategoryPath(p => [...p, cat]);
                } else {
                  setCategoryPath(p => [...p, cat]);
                  setCategoryOpen(false);
                }
              }}
            >
              <span>{cat.name}</span>
              {cat.children?.length ? (
                <span className="text-neutral-400">›</span>
              ) : (
                <span className="w-4 h-4 rounded-full border border-neutral-400" />
              )}
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
