"use client";

import ColorMultiSelect from "@/src/components/ColorMultiSelect";
import type { Color } from "@/src/models/Color";

type ColorsSectionProps = {
  colors: number[];
  colorOptions: Color[];
  loading: boolean;
  error: string | null;
  onChange: (colors: number[]) => void;
};

export default function ColorsSection({
  colors,
  colorOptions,
  loading,
  error,
  onChange,
}: ColorsSectionProps) {
  return (
    <div className="space-y-2">
      <label className="text-sm font-medium text-neutral-700">Couleurs</label>

      {loading ? (
        <p className="text-xs text-neutral-500">Chargement des couleurs...</p>
      ) : error ? (
        <p className="text-xs text-red-600">{error}</p>
      ) : (
        <ColorMultiSelect
          options={colorOptions}
          value={colors}
          onChange={onChange}
          placeholder="Toutes"
          disabled={colorOptions.length === 0}
        />
      )}
    </div>
  );
}
