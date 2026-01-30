"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { CityNode } from "@/src/services/listingsClient";

type Props = {
  value: number[];
  onChange: (ids: number[]) => void;
  options: CityNode[];
  placeholder?: string;
  autoOpen?: boolean;
  disabled?: boolean;
  alwaysOpen?: boolean;
  showTrigger?: boolean;
};

export default function CityTreePicker({
  value,
  onChange,
  options,
  placeholder = "Toutes les villes",
  autoOpen = false,
  disabled = false,
  alwaysOpen = false,
  showTrigger = true,
}: Props) {
  const [cityOpen, setCityOpen] = useState(false);
  const [cityPath, setCityPath] = useState<CityNode[]>([]);
  const cityRef = useRef<HTMLDivElement | null>(null);
  const selectedIds = useMemo(() => new Set(value), [value]);
  const isOpen = alwaysOpen ? true : cityOpen;

  const findCityPath = (
    nodes: CityNode[],
    targetId: number,
    trail: CityNode[] = []
  ): CityNode[] | null => {
    for (const node of nodes) {
      if (node.id === targetId) return [...trail, node];
      if (node.children?.length) {
        const found = findCityPath(node.children, targetId, [...trail, node]);
        if (found) return found;
      }
    }
    return null;
  };

  const cityLabelMap = useMemo(() => {
    const map = new Map<number, string>();
    const walk = (nodes: CityNode[]) => {
      nodes.forEach((node) => {
        map.set(node.id, node.name);
        if (node.children?.length) walk(node.children);
      });
    };
    walk(options);
    return map;
  }, [options]);

  const selectionLabel = useMemo(() => {
    if (value.length === 0) return placeholder;
    if (value.length === 1) return cityLabelMap.get(value[0]) ?? placeholder;
    return `${value.length} villes sélectionnées`;
  }, [cityLabelMap, placeholder, value]);

  useEffect(() => {
    if (alwaysOpen || !cityOpen) return;

    const handleClickOutside = (e: MouseEvent) => {
      if (cityRef.current && !cityRef.current.contains(e.target as Node)) {
        setCityOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [alwaysOpen, cityOpen]);

  useEffect(() => {
    if (autoOpen && !alwaysOpen) {
      setCityOpen(true);
    }
  }, [alwaysOpen, autoOpen]);

  useEffect(() => {
    if (!value.length) {
      setCityPath([]);
      return;
    }

    const path = findCityPath(options, value[0]);
    if (!path) {
      setCityPath([]);
      return;
    }

    const lastNode = path.at(-1);
    if (lastNode?.children?.length) {
      setCityPath(path);
    } else {
      setCityPath(path.slice(0, -1));
    }
  }, [options, value]);

  const currentCities = useMemo(
    () =>
      cityPath.length === 0
        ? options
        : cityPath.at(-1)?.children ?? [],
    [cityPath, options]
  );

  return (
    <section ref={cityRef} className="relative w-full">
      {showTrigger && (
        <button
          type="button"
          onClick={() => setCityOpen((open) => !open)}
          className="
            w-full
            px-0 py-0
            text-sm
            bg-transparent
            border-none
            flex justify-between items-center
          "
          disabled={disabled}
        >
          <span className="truncate">{selectionLabel}</span>
          <span className="text-neutral-400">▾</span>
        </button>
      )}

      {isOpen && (
        <div className="absolute z-50 mt-1 w-full bg-white border border-neutral-300 rounded-md shadow-lg max-h-64 overflow-y-auto">
          {/* Header */}
          <div className="flex items-center gap-2 px-3 py-2 border-b text-sm font-medium">
            {cityPath.length > 0 && (
              <button
                onClick={() => {
                  setCityPath((p) => p.slice(0, -1));
                }}
                className="text-[#660033] text-xl font-bold"
              >
                ←
              </button>
            )}
            <span>{cityPath.at(-1)?.name ?? "Villes"}</span>
          </div>

          {/* "Tous" — visible uniquement hors niveau racine */}
          {cityPath.length > 0 && (
            <button
              className="w-full flex items-center justify-between px-3 py-2 text-sm hover:bg-neutral-100"
              onClick={() => {
                onChange([]);
              }}
            >
              <span>Tous</span>
              <span
                className={`w-4 h-4 rounded-full border ${
                  value.length === 0
                    ? "bg-[#660033] border-[#660033]"
                    : "border-neutral-400"
                }`}
              />
            </button>
          )}

          {/* Cities */}
          {currentCities.map((city) => (
            <button
              key={city.id}
              className="w-full flex items-center justify-between px-3 py-2 text-sm hover:bg-neutral-100"
              onClick={() => {
                if (city.children?.length) {
                  setCityPath((path) => [...path, city]);
                } else {
                  const next = new Set(selectedIds);
                  if (next.has(city.id)) {
                    next.delete(city.id);
                  } else {
                    next.add(city.id);
                  }
                  onChange(Array.from(next));
                }
              }}
            >
              <span>{city.name}</span>
              {city.children?.length ? (
                <span className="text-neutral-400">›</span>
              ) : (
                <span
                  className={`w-4 h-4 rounded-full border ${
                    selectedIds.has(city.id)
                      ? "bg-[#660033] border-[#660033]"
                      : "border-neutral-400"
                  }`}
                />
              )}
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
