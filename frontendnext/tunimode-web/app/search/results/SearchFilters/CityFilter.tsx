"use client";

import { memo } from "react";
import CityDropdown from "./CityDropdown";
import type { CityOption } from "@/src/services/listingsClient";

type CityFilterProps = {
  value: number | null;
  options: CityOption[];
  onChange: (value: number | null) => void;
};

const CityFilter = ({ value, options, onChange }: CityFilterProps) => {
  return <CityDropdown options={options} value={value} onChange={onChange} />;
};

export default memo(CityFilter);
