"use client";

import { memo } from "react";

type PriceFilterProps = {
  minValue: string;
  maxValue: string;
  onMinChange: (value: string) => void;
  onMaxChange: (value: string) => void;
};

const PriceFilter = ({ minValue, maxValue, onMinChange, onMaxChange }: PriceFilterProps) => {
  return (
    <div className="grid grid-cols-2 gap-3">
      <input
        className="w-full border border-neutral-300 rounded-md px-3 py-2 text-sm bg-white"
        placeholder="Min"
        value={minValue}
        onChange={(event) => onMinChange(event.target.value)}
        inputMode="decimal"
      />
      <input
        className="w-full border border-neutral-300 rounded-md px-3 py-2 text-sm bg-white"
        placeholder="Max"
        value={maxValue}
        onChange={(event) => onMaxChange(event.target.value)}
        inputMode="decimal"
      />
    </div>
  );
};

export default memo(PriceFilter);
