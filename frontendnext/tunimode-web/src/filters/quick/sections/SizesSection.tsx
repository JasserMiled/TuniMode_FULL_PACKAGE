"use client";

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
      ) : null}

      <select
        multiple
        className="w-full border border-neutral-300 rounded-md px-3 py-2 text-sm bg-white"
        value={value}
        onChange={(event) => {
          const selected = Array.from(event.target.selectedOptions)
            .map((option) => option.value)
            .filter(Boolean);
          onChange(selected);
        }}
        disabled={!categoryId || loading || !!error || options.length === 0}
      >
        {options.length === 0 && (
          <option value="" disabled>
            Aucune taille disponible
          </option>
        )}
        {options.map((size) => (
          <option key={size} value={size}>
            {size}
          </option>
        ))}
      </select>
    </div>
  );
}
