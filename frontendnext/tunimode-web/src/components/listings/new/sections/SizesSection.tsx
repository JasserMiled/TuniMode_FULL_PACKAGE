"use client";

type SizesSectionProps = {
  sizes: string[];
  sizeOptions: string[];
  loading: boolean;
  error: string | null;
  onToggleSize: (size: string) => void;
};

export default function SizesSection({
  sizes,
  sizeOptions,
  loading,
  error,
  onToggleSize,
}: SizesSectionProps) {
	console.log("DEBUG sizes", sizes);
console.log("DEBUG sizeOptions", sizeOptions);

  return (
  
    <div className="space-y-2">
      <label className="text-sm font-medium text-neutral-700">Tailles</label>

      {loading && <p className="text-xs text-neutral-500">Chargement des tailles...</p>}

      {error && <p className="text-xs text-red-600">{error}</p>}

      {sizeOptions.length > 0 ? (
        <div className="flex flex-wrap gap-2">
          {sizeOptions.map((size) => (
            <button
              key={size}
              type="button"
              onClick={() => onToggleSize(size)}
              className={`px-3 py-1 rounded-full border text-sm ${
                sizes.includes(size)
                  ? "bg-blue-600 text-white border-blue-600"
                  : "border-neutral-200"
              }`}
            >
              {size}
            </button>
          ))}
        </div>
      ) : (
        <p className="text-xs text-neutral-500">
          Sélectionnez une catégorie pour voir les tailles disponibles.
        </p>
      )}
    </div>
  );
}
