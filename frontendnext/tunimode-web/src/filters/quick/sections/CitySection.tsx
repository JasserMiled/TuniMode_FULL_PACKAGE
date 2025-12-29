"use client";

import type { CityOption } from "@/src/services/listingsClient";

type CitySectionProps = {
  value: number | null;
  options: CityOption[];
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
      <div className="relative">
        <select
          className="w-full pr-3 py-2 rounded-md border border-neutral-300 bg-white text-sm"
          value={value ?? ""}
          onChange={(event) => {
            const selected = event.target.value;
            onChange(selected ? Number(selected) : null);
          }}
          disabled={loading}
        >
          <option value="">Toutes les villes</option>
          {options.map((option) => (
            <option key={option.id} value={option.id}>
              {option.name}
            </option>
          ))}
        </select>
      </div>
      {loading && (
        <p className="text-xs text-neutral-500">Chargement des villes...</p>
      )}
      {error && <p className="text-xs text-red-600">{error}</p>}
    </section>
  );
}
