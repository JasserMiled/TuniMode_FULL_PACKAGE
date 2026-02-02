"use client";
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
      ) : null}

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
        disabled={loading || !!error || options.length === 0}
      >
        {options.length === 0 && (
          <option value="" disabled>
            Aucune couleur disponible
          </option>
        )}
        {options.map((color) => (
          <option key={color.id} value={color.id}>
            {color.name}
          </option>
        ))}
      </select>
    </div>
  );
}
