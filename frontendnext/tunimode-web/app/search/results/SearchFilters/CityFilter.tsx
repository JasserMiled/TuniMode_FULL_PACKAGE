"use client";

import { memo } from "react";
import type { CityOption } from "@/src/services/listingsClient";

type CityFilterProps = {
  value: number | null;
  options: CityOption[];
  onChange: (value: number | null) => void;
  disabled?: boolean;
  helperText?: string | null;
  errorText?: string | null;
};

const CityFilter = ({
  value,
  options,
  onChange,
  disabled,
  helperText,
  errorText,
}: CityFilterProps) => {
  return (
    <div className="space-y-2">
      <select
        className="w-full pr-3 py-2 rounded-md border border-neutral-300 bg-white text-sm"
        value={value ?? ""}
        onChange={(event) => {
          const selected = event.target.value;
          onChange(selected ? Number(selected) : null);
        }}
        disabled={disabled}
      >
        <option value="">Toutes les villes</option>
        {options.map((option) => (
          <option key={option.id} value={option.id}>
            {option.name}
          </option>
        ))}
      </select>
      {helperText ? <p className="text-xs text-neutral-500">{helperText}</p> : null}
      {errorText ? <p className="text-xs text-red-600">{errorText}</p> : null}
    </div>
  );
};

export default memo(CityFilter);
