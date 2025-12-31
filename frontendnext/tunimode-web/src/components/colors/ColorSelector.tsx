"use client";

import type { SanitizedOption } from "@/src/domain/colorOptions";

type ColorSelectorProps = {
  label: string;
  name?: string;
  options: SanitizedOption[];
  selected: string | null;
  onSelect: (value: string | null) => void;
  disabled?: boolean;
};

export default function ColorSelector({
  label,
  name = "color",
  options,
  selected,
  onSelect,
  disabled = false,
}: ColorSelectorProps) {
  return (
    <fieldset className="space-y-2" disabled={disabled}>
      <legend className="text-sm font-medium text-gray-700">{label}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((option) => {
          const isSelected = selected === option.raw;
          const isDisabled = disabled || option.available === false;
          return (
            <label
              key={option.raw}
              className={`flex items-center gap-2 rounded-full border px-3 py-2 text-sm transition focus-within:ring-2 focus-within:ring-primary/40 ${
                isDisabled
                  ? "cursor-not-allowed border-gray-200 bg-gray-50 opacity-60"
                  : "cursor-pointer border-gray-300 hover:border-gray-400"
              } ${isSelected ? "border-primary bg-primary/5" : ""}`}
            >
              <span
                className={`inline-block h-4 w-4 rounded-full border border-gray-300 ${
                  isSelected ? "ring-2 ring-primary/50" : ""
                }`}
                style={{ backgroundColor: option.hex_code || "#f3f4f6" }}
                aria-hidden="true"
              />
              <span className="text-gray-700">{option.label}</span>
              <input
                type="radio"
                name={name}
                value={option.raw}
                checked={isSelected}
                onChange={() => onSelect(option.raw)}
                className="sr-only"
                disabled={isDisabled}
                aria-label={`Sélectionner la couleur ${option.label}`}
              />
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
