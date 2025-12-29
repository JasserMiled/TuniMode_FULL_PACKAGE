"use client";

import type { ActiveFilterItem, ActiveFilterKey } from "./domain/filterLabels";

type ActiveFilterChipProps = {
  filter: ActiveFilterItem;
  onRemove?: (key: ActiveFilterKey) => void;
};

export default function ActiveFilterChip({ filter, onRemove }: ActiveFilterChipProps) {
  return (
    <span
      className="
        inline-flex items-center gap-2 rounded-full
        border border-[#660033]
        bg-[#F7E6ED]
        px-3 py-1.5 text-sm font-semibold
        text-[#660033]
        shadow-sm
        transition-colors duration-150
      "
    >
      <span>{filter.value}</span>

      {onRemove ? (
        <button
          onClick={() => onRemove(filter.key)}
          className="
            ml-1
            text-[#660033]
            hover:text-[#520026]
            transition-colors
            focus-visible:outline-none
            focus-visible:ring-2 focus-visible:ring-[#660033]/30
          "
          aria-label={`Supprimer le filtre ${filter.label}`}
          type="button"
        >
          ✕
        </button>
      ) : null}
    </span>
  );
}
