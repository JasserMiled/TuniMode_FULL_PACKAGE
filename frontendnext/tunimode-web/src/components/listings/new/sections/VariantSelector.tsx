"use client";

type VariantSelectorProps = {
  colors: string[];
  selectedColor: string | null;
  onSelect: (color: string) => void;
};

export default function VariantSelector({
  colors,
  selectedColor,
  onSelect,
}: VariantSelectorProps) {
  if (colors.length === 0) {
    return (
      <div className="text-sm text-neutral-500 text-center">
        Ajoutez une couleur pour sélectionner les images.
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <p className="text-sm font-medium text-neutral-700 text-center">Couleurs</p>
      <div className="flex flex-wrap justify-center gap-2">
        {colors.map((color) => {
          const isSelected = selectedColor === color;
          return (
            <button
              key={color}
              type="button"
              onClick={() => onSelect(color)}
              className={`px-3 py-1 rounded-full border text-sm transition ${
                isSelected
                  ? "bg-[#660033] text-white border-[#660033]"
                  : "border-neutral-300 text-neutral-700 hover:border-[#660033]"
              }`}
            >
              {color}
            </button>
          );
        })}
      </div>
    </div>
  );
}
