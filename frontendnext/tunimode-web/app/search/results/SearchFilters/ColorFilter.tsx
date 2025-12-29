"use client";

import { memo } from "react";
import ColorMultiSelect from "@/src/components/ColorMultiSelect";
import type { ColorOption } from "@/src/services/listingsClient";

type ColorFilterProps = {
  options: ColorOption[];
  value: string[];
  onChange: (value: string[]) => void;
  placeholder?: string;
  helperText?: string | null;
  errorText?: string | null;
};

const ColorFilter = ({
  options,
  value,
  onChange,
  placeholder = "Toutes",
  helperText,
  errorText,
}: ColorFilterProps) => {
  return (
    <div className="space-y-2">
      {helperText ? <p className="text-xs text-neutral-500">{helperText}</p> : null}
      {errorText ? <p className="text-xs text-red-600">{errorText}</p> : null}
      {options.length > 0 ? (
        <ColorMultiSelect
          options={options}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
        />
      ) : null}
    </div>
  );
};

export default memo(ColorFilter);
