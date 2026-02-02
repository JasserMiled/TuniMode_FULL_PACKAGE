"use client";

import { useMemo } from "react";
import type { CityNode } from "@/src/services/listingsClient";

type CitySectionProps = {
  value: number[];
  options: CityNode[];
  loading: boolean;
  error: string | null;
  onChange: (value: number[]) => void;
};

export default function CitySection({
  value,
  options,
  loading,
  error,
  onChange,
}: CitySectionProps) {
  const flattenedCities = useMemo(() => {
    const items: Array<{ id: number; label: string }> = [];
    const walk = (nodes: CityNode[], trail: string[] = []) => {
      nodes.forEach((node) => {
        const nextTrail = [...trail, node.name];
        if (!node.children?.length) {
          items.push({ id: node.id, label: nextTrail.join(" › ") });
        } else {
          walk(node.children, nextTrail);
        }
      });
    };
    walk(options);
    return items;
  }, [options]);

  return (
    <section>
      <p className="text-sm font-semibold mb-1">Ville</p>
      <select
        multiple
        className="w-full border border-neutral-300 rounded-md px-3 py-2 text-sm bg-white"
        value={value.map(String)}
        onChange={(event) => {
          const selected = Array.from(event.target.selectedOptions)
            .map((option) => option.value)
            .filter(Boolean)
            .map((option) => Number(option))
            .filter((option) => Number.isFinite(option));
          onChange(selected);
        }}
        disabled={loading || !!error || flattenedCities.length === 0}
      >
        {flattenedCities.length === 0 && (
          <option value="" disabled>
            Aucune ville disponible
          </option>
        )}
        {flattenedCities.map((city) => (
          <option key={city.id} value={city.id}>
            {city.label}
          </option>
        ))}
      </select>
      {loading && (
        <p className="text-xs text-neutral-500">Chargement des villes...</p>
      )}
      {error && <p className="text-xs text-red-600">{error}</p>}
    </section>
  );
}
