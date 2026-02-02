"use client";

import ColorMultiSelect from "@/src/components/ColorMultiSelect";
import type { Color } from "@/src/models/Color";

type ColorsSectionProps = {
  value: number[];
  options: Color[];
  loading: boolean;
  error: string | null;
  onChange: (value: number[]) => void;
};

export default function ColorsSection({
  value,
  options,
  loading,
  error,
  onChange,
}: ColorsSectionProps) {
  return (
    <div>
      <p className="text-sm font-semibold mb-1">Couleurs</p>

      {loading ? (
        <p className="text-xs text-neutral-500">Chargement des couleurs...</p>
      ) : error ? (
        <p className="text-xs text-red-600">{error}</p>
      ) : options.length === 0 ? (
        <p className="text-xs text-neutral-500">Aucune couleur disponible.</p>
      ) : (
        <ColorMultiSelect
          options={options}
          value={value}
          onChange={onChange}
          placeholder="Toutes"
        />
      )}
    </div>
  );
}
