"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { CityNode } from "@/src/services/listingsClient";

type Props = {
  value: number[];
  options: CityNode[];
  onChange: (ids: number[]) => void;
};

export default function CityTreePicker({ value, options, onChange }: Props) {
  const [cityPath, setCityPath] = useState<CityNode[]>([]);
  const cityRef = useRef<HTMLDivElement | null>(null);
  const selectedIds = useMemo(() => new Set(value), [value]);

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
  }, [value, options]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (cityRef.current && !cityRef.current.contains(e.target as Node)) {
        onChange([...value]);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () =>
      document.removeEventListener("mousedown", handleClickOutside);
  }, [onChange, value]);

  const currentCities = useMemo(
    () =>
      cityPath.length === 0
        ? options
        : cityPath.at(-1)?.children ?? [],
    [cityPath, options]
  );

  return (
    <section
      ref={cityRef}
      className="w-72 bg-white border border-neutral-200 rounded-xl shadow-xl max-h-[420px] overflow-y-auto"
    >
      {cityPath.length > 0 && (
        <div className="flex items-center gap-2 px-4 py-3 border-b text-sm font-semibold">
          <button
            onClick={() => {
              const p = cityPath.slice(0, -1);
              setCityPath(p);
            }}
            className="text-[#660033] text-xl font-bold"
          >
            ←
          </button>
          <span>{cityPath.at(-1)?.name}</span>
        </div>
      )}

      <button
        className="w-full flex items-center justify-between px-4 py-3 text-sm hover:bg-neutral-100"
        onClick={() => {
          onChange([]);
        }}
      >
        <span>Tous</span>
        <span
          className={`w-4 h-4 rounded-full border ${
            value.length === 0 ? "bg-[#660033] border-[#660033]" : "border-neutral-400"
          }`}
        />
      </button>

      {currentCities.map((city) => (
        <button
          key={city.id}
          className="w-full flex items-center justify-between px-4 py-3 text-sm hover:bg-neutral-100"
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
            <span className="text-neutral-400 text-lg">›</span>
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
    </section>
  );
}
