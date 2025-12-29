import React from "react";
import { SanitizedOption } from "@/src/offers/components/OfferModal/domain/offerRules";
import VariantOption from "@/src/offers/components/OfferModal/OfferVariantSection/VariantOption";

type ColorSelectorProps = {
  options: SanitizedOption[];
  selectedColor: string | null;
  onSelect: (value: string) => void;
};

const ColorSelector: React.FC<ColorSelectorProps> = ({
  options,
  selectedColor,
  onSelect,
}) => (
  <div className="space-y-2">
    <p className="text-sm font-medium">Couleur</p>
    <div className="flex flex-wrap gap-2">
      {options.map((color) => (
        <VariantOption
          key={color.raw}
          name="color"
          value={color.raw}
          label={color.label}
          checked={selectedColor === color.raw}
          onSelect={onSelect}
        />
      ))}
    </div>
  </div>
);

export default ColorSelector;
