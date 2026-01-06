"use client";

import { memo } from "react";
import SizeMultiSelect from "@/src/components/SizeMultiSelect";

type SizeFilterProps = {
  options: string[];
  value: string[];
  onChange: (value: string[]) => void;
  placeholder?: string;
  helperText?: string | null;
  errorText?: string | null;
  autoOpen?: boolean;
};

const SizeFilter = ({
  options,
  value,
  onChange,
  placeholder = "Toutes",
  helperText,
  errorText,
  autoOpen,
}: SizeFilterProps) => {
  return (
    <div className="space-y-2">
      {helperText ? <p className="text-xs text-neutral-500">{helperText}</p> : null}
      {errorText ? <p className="text-xs text-red-600">{errorText}</p> : null}
      {options.length > 0 ? (
        <SizeMultiSelect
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

export default memo(SizeFilter);
