"use client";

import { memo } from "react";
import ColorMultiSelect from "@/src/components/ColorMultiSelect";
import type { Color } from "@/src/models/Color";

type ColorFilterProps = {
  options: Color[];
  value: number[];
  onChange: (value: number[]) => void;
  placeholder?: string;
  helperText?: string | null;
  errorText?: string | null;
  autoOpen?: boolean;
};

const ColorFilter = ({
  options,
  value,
  onChange,
  placeholder = "Toutes",
  helperText,
  errorText,
  autoOpen,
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
          autoOpen={autoOpen}
        />
      ) : null}
    </div>
  );
};

export default memo(ColorFilter);
