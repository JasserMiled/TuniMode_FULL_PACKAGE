"use client";

import { memo } from "react";
import ColorMultiSelect from "./ColorMultiSelect";
import type { Color } from "@/src/models/Color";

type ColorFilterProps = {
  options: Color[];
  value: number[];
  onChange: (value: number[]) => void;
};

const ColorFilter = ({ options, value, onChange }: ColorFilterProps) => {
  return (
    <ColorMultiSelect
      options={options}
      value={value}
      onChange={onChange}
      autoOpen
	  hideButton   
    />
  );
};

export default memo(ColorFilter);
