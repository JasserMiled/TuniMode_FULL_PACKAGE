"use client";

import { SanitizedOption } from "../domain/cartRules";
import VariantSelector from "@/src/components/ui/VariantSelector";

type ColorSelectorProps = {
  options: SanitizedOption[];
  selected: string | null;
  onSelect: (color: string | null) => void;
};

export const ColorSelector = ({
  options,
  selected,
  onSelect,
}: ColorSelectorProps) => (
  <VariantSelector
    label="Couleur"
    options={options}
    selected={selected}
    onSelect={(value) => onSelect(value)}
    optionVariant="button"
  />
);
