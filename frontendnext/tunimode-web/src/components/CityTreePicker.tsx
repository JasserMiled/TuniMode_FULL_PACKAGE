"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { CityNode } from "@/src/services/listingsClient";

type Props = {
  value: number | null;
  onChange: (id: number | null) => void;
  options: CityNode[];
  placeholder?: string;
  autoOpen?: boolean;
  disabled?: boolean;
};

export default function CityTreePicker({
  value,
  onChange,
  options,
  placeholder = "Toutes les villes",
  autoOpen = false,
  disabled = false,
}: Props) {
  const [cityOpen, setCityOpen] = useState(false);
  const [cityPath, setCityPath] = useState<CityNode[]>([]);
  const cityRef = useRef<HTMLDivElement | null>(null);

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
    if (!value) {
      setCityPath([]);
      return;
    }
    const path = findCityPath(options, value);
    setCityPath(path ?? []);
  }, [value, options]);

  useEffect(() => {
    if (!cityOpen) return;

    const handleClickOutside = (e: MouseEvent) => {
      if (cityRef.current && !cityRef.current.contains(e.target as Node)) {
        setCityOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [cityOpen]);

  useEffect(() => {
    if (autoOpen) {
      setCityOpen(true);
    }
  }, [autoOpen]);

  const currentCities = useMemo(
    () =>
      cityPath.length === 0
        ? options
        : cityPath.at(-1)?.children ?? [],
    [cityPath, options]
  );

  return (
    <section ref={cityRef} className="relative w-full">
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
        <span className="truncate">
          {cityPath.length === 0
            ? placeholder
            : cityPath.map((city) => city.name).join(" › ")}
        </span>
        <span className="text-neutral-400">▾</span>
      </button>

      {cityOpen && (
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
                onChange(cityPath.at(-1)?.id ?? null);
                setCityOpen(false);
              }}
            >
              <span>Tous</span>
              <span className="w-4 h-4 rounded-full border border-neutral-400" />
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
                  onChange(city.id);
                  setCityPath((path) => [...path, city]);
                  setCityOpen(false);
                }
              }}
            >
              <span>{city.name}</span>
              {city.children?.length ? (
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
