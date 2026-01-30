"use client";

import { memo } from "react";
import CityTreePicker from "@/src/components/CityTreePicker";
import type { CityNode } from "@/src/services/listingsClient";

type CityFilterProps = {
  value: number[];
  options: CityNode[];
  onChange: (value: number[]) => void;
};

const CityFilter = ({ value, options, onChange }: CityFilterProps) => {
  return (
    <div className="w-72">
      <CityTreePicker
        options={options}
        value={value}
        onChange={onChange}
        alwaysOpen
        showTrigger={false}
      />
    </div>
  );
};

export default memo(CityFilter);
