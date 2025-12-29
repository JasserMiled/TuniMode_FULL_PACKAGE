import React from "react";
import { SanitizedOption } from "@/src/orders/components/OrderModal/domain/orderRules";
import VariantSelector from "@/src/components/ui/VariantSelector";

type SizeSelectorProps = {
  options: SanitizedOption[];
  selectedSize: string | null;
  onSelect: (value: string) => void;
};

const SizeSelector: React.FC<SizeSelectorProps> = ({
  options,
  selectedSize,
  onSelect,
}) => (
  <VariantSelector
    label="Taille"
    name="size"
    options={options}
    selected={selectedSize}
    onSelect={onSelect}
    optionVariant="radio"
  />
);

export default SizeSelector;
