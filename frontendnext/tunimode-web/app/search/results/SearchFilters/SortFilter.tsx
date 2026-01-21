"use client";

import { memo } from "react";

type SortOption = {
  value: "price_asc" | "price_desc";
  label: string;
};

const sortOptions: SortOption[] = [
  { value: "price_asc", label: "Prix croissant" },
  { value: "price_desc", label: "Prix décroissant" },
];

type SortFilterProps = {
  value?: "price_asc" | "price_desc";
  onChange: (value?: "price_asc" | "price_desc") => void;
};

const SortFilter = ({ value, onChange }: SortFilterProps) => {
  return (
    <section className="w-64 bg-white border border-neutral-200 rounded-xl shadow-xl overflow-hidden">
      <button
        type="button"
        className="w-full flex items-center justify-between px-4 py-3 text-sm hover:bg-neutral-100"
        onClick={(event) => {
          event.stopPropagation();
          onChange(undefined);
        }}
      >
        <span>Par défaut</span>
        <span
          className={`w-4 h-4 rounded-full border ${
            !value ? "bg-[#660033] border-[#660033]" : "border-neutral-400"
          }`}
        />
      </button>
      {sortOptions.map((option) => {
        const checked = option.value === value;

        return (
          <button
            key={option.value}
            type="button"
            className="w-full flex items-center justify-between px-4 py-3 text-sm hover:bg-neutral-100"
            onClick={(event) => {
              event.stopPropagation();
              onChange(option.value);
            }}
          >
            <span>{option.label}</span>
            <span
              className={`w-4 h-4 rounded-full border ${
                checked ? "bg-[#660033] border-[#660033]" : "border-neutral-400"
              }`}
            />
          </button>
        );
      })}
    </section>
  );
};

export default memo(SortFilter);
