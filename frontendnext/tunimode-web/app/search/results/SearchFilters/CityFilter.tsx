"use client";

import { memo } from "react";
import CityTreePicker from "./CityTreePicker";
import type { CityNode } from "@/src/services/listingsClient";

type CityFilterProps = {
  value: number | null;
  options: CityNode[];
  onChange: (value: number | null) => void;
};

const CityFilter = ({ value, options, onChange }: CityFilterProps) => {
  return <CityTreePicker options={options} value={value} onChange={onChange} />;
};

export default memo(CityFilter);
