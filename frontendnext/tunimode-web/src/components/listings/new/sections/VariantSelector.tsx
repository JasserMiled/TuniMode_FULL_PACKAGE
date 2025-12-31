"use client";

import type { Color } from "@/src/models/Color";
import ColorSelector from "@/src/components/colors/ColorSelector";
import { sanitizeColorOptions } from "@/src/domain/colorOptions";

type VariantSelectorProps = {
  colors: Color[];
  selectedColor: number | null;
  onSelect: (color: number) => void;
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

  const options = sanitizeColorOptions(colors);

  return (
    <ColorSelector
      label="Couleurs"
      name="listing-image-color"
      options={options}
      selected={selectedColor === null ? null : String(selectedColor)}
      onSelect={(value) => {
        if (value === null) return;
        onSelect(Number(value));
      }}
    />
  );
}
