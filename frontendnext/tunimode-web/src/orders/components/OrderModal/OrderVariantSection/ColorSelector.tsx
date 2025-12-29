import React from "react";
import { SanitizedOption } from "@/src/orders/components/OrderModal/domain/orderRules";
import VariantSelector from "@/src/components/ui/VariantSelector";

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
  <VariantSelector
    label="Couleur"
    name="color"
    options={options}
    selected={selectedColor}
    onSelect={onSelect}
    optionVariant="radio"
  />
);

export default ColorSelector;
