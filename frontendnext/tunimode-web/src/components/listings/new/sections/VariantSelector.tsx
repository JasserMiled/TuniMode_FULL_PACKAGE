"use client";

import type { ListingFormVariant } from "@/src/components/listings/new/domain/listing";

type VariantSelectorProps = {
  variants: ListingFormVariant[];
  selectedVariantId: number | null;
  onSelect: (variantId: number) => void;
};

const getVariantLabel = (variant: ListingFormVariant) => {
  if (!variant.size && !variant.color) return "Unique";
  if (!variant.size) return variant.color ?? "Couleur";
  if (!variant.color) return variant.size ?? "Taille";
  return `${variant.size} / ${variant.color}`;
};

export default function VariantSelector({
  variants,
  selectedVariantId,
  onSelect,
}: VariantSelectorProps) {
  if (variants.length === 0) {
    return (
      <div className="text-sm text-neutral-500 text-center">
        Ajoutez une taille ou une couleur pour créer des variantes.
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <p className="text-sm font-medium text-neutral-700 text-center">Variantes</p>
      <div className="flex flex-wrap justify-center gap-2">
        {variants.map((variant) => {
          const isSelected = selectedVariantId === variant.id;
          return (
            <button
              key={variant.id}
              type="button"
              onClick={() => onSelect(variant.id)}
              className={`px-3 py-1 rounded-full border text-sm transition ${
                isSelected
                  ? "bg-[#660033] text-white border-[#660033]"
                  : "border-neutral-300 text-neutral-700 hover:border-[#660033]"
              }`}
            >
              {getVariantLabel(variant)}
            </button>
          );
        })}
      </div>
    </div>
  );
}
