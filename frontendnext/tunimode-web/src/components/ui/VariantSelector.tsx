"use client";

import React from "react";
import VariantOption from "@/src/components/ui/VariantOption";

type VariantSelectorProps = {
  label: string;
  name?: string;
  options: Array<{ raw: string; label: string }>;
  selected: string | null;
  onSelect: (value: string) => void;
  optionVariant: "radio" | "button";
};

const VariantSelector: React.FC<VariantSelectorProps> = ({
  label,
  name,
  options,
  selected,
  onSelect,
  optionVariant,
}) => (
  <div className="space-y-2">
    <p className="text-sm font-medium">{label}</p>
    <div className="flex flex-wrap gap-2">
      {options.map((option) => (
        <VariantOption
          key={option.raw}
          variant={optionVariant}
          name={name}
          value={option.raw}
          label={option.label}
          checked={selected === option.raw}
          onSelect={onSelect}
        />
      ))}
    </div>
  </div>
);

export default VariantSelector;
