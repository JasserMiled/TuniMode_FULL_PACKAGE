"use client";

import { SanitizedOption } from "../domain/cartRules";
import { OptionButton } from "./OptionButton";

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
  <div className="space-y-2">
    <p className="text-sm font-medium">Couleur</p>
    <div className="flex flex-wrap gap-2">
      {options.map((color) => (
        <OptionButton
          key={color.raw}
          label={color.label}
          selected={selected === color.raw}
          onClick={() => onSelect(color.raw)}
        />
      ))}
    </div>
  </div>
);
