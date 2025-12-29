"use client";

import { SanitizedOption } from "../domain/cartRules";
import { OptionButton } from "./OptionButton";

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
  <div className="space-y-2">
    <p className="text-sm font-medium">Taille</p>
    <div className="flex flex-wrap gap-2">
      {options.map((size) => (
        <OptionButton
          key={size.raw}
          label={size.label}
          selected={selected === size.raw}
          onClick={() => onSelect(size.raw)}
        />
      ))}
    </div>
  </div>
);
