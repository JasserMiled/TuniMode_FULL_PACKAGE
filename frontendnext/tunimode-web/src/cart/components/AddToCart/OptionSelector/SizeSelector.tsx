"use client";

import { SanitizedOption } from "../domain/cartRules";
import VariantSelector from "@/src/components/ui/VariantSelector";

type SizeSelectorProps = {
  options: SanitizedOption[];
  selected: string | null;
  onSelect: (size: string | null) => void;
};

export const SizeSelector = ({
  options,
  selected,
  onSelect,
}: SizeSelectorProps) => (
  <VariantSelector
    label="Taille"
    options={options}
    selected={selected}
    onSelect={(value) => onSelect(value)}
    optionVariant="button"
  />
);
