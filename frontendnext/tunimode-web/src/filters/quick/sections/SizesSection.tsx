"use client";

import SizeMultiSelect from "@/src/components/SizeMultiSelect";

type SizesSectionProps = {
  categoryId: number | null;
  value: string[];
  options: string[];
  loading: boolean;
  error: string | null;
  onChange: (value: string[]) => void;
};

export default function SizesSection({
  categoryId,
  value,
  options,
  loading,
  error,
  onChange,
}: SizesSectionProps) {
  return (
    <div>
      <p className="text-sm font-semibold mb-1">Tailles</p>

      {!categoryId ? (
        <p className="text-xs text-neutral-500">
          Sélectionnez une catégorie pour afficher les tailles.
        </p>
      ) : loading ? (
        <p className="text-xs text-neutral-500">Chargement des tailles...</p>
      ) : error ? (
        <p className="text-xs text-red-600">{error}</p>
      ) : options.length === 0 ? (
        <p className="text-xs text-neutral-500">
          Aucune taille pour cette catégorie.
        </p>
      ) : (
        <SizeMultiSelect
          options={options}
          value={value}
          onChange={onChange}
          placeholder="Toutes"
        />
      )}
    </div>
  );
}
