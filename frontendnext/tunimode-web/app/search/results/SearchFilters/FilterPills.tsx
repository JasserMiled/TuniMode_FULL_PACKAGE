"use client";

import { memo } from "react";
import type { FilterPill } from "../domain/pills";
import type { FilterPillKey } from "../domain/filters";

type FilterPillsProps = {
  pills: FilterPill[];
  activeKey: FilterPillKey | null;
  onToggle: (key: FilterPillKey) => void;
};

const FilterPills = ({ pills, activeKey, onToggle }: FilterPillsProps) => {
  return (
    <div className="flex flex-wrap items-center gap-2 sm:gap-3">
      {pills.map((pill) => {
        const isActive = activeKey === pill.key;
        const isDisabled = Boolean(pill.disabled);
        const className = `inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold
          transition-colors duration-150
          focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#660033]/30
          ${
            pill.active
              ? "border-[#660033] bg-[#F7E6ED] text-[#660033]"
              : "border-neutral-300 bg-white text-neutral-700 hover:border-[#660033] hover:text-[#660033]"
          }
          ${isDisabled ? "opacity-50 cursor-not-allowed" : "cursor-pointer"}
        `;

        return (
          <button
            key={pill.key}
            onClick={!isDisabled ? () => onToggle(pill.key) : undefined}
            disabled={isDisabled}
            className={className}
            type="button"
            aria-expanded={isActive}
          >
            <span>{pill.label}</span>
            <span className="text-neutral-400">⌄</span>
          </button>
        );
      })}
    </div>
  );
};

export default memo(FilterPills);
