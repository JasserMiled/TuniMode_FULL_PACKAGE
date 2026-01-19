"use client";

import { memo } from "react";
import SizeDropdown from "./SizeDropdown";

type SizeFilterProps = {
  options: string[];
  value: string[];
  onChange: (value: string[]) => void;
};

const SizeFilter = ({ options, value, onChange }: SizeFilterProps) => {
  return <SizeDropdown options={options} value={value} onChange={onChange} />;
};

export default memo(SizeFilter);
