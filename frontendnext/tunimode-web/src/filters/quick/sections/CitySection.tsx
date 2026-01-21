"use client";

import CityTreePicker from "@/src/components/CityTreePicker";
import type { CityNode } from "@/src/services/listingsClient";

type CitySectionProps = {
  value: number | null;
  options: CityNode[];
  loading: boolean;
  error: string | null;
  onChange: (value: number | null) => void;
};

export default function CitySection({
  value,
  options,
  loading,
  error,
  onChange,
}: CitySectionProps) {
  return (
    <section>
      <p className="text-sm font-semibold mb-1">Ville</p>
      <CityTreePicker
        value={value}
        onChange={onChange}
        options={options}
        placeholder="Toutes les villes"
        disabled={loading}
      />
      {loading && (
        <p className="text-xs text-neutral-500">Chargement des villes...</p>
      )}
      {error && <p className="text-xs text-red-600">{error}</p>}
    </section>
  );
}
