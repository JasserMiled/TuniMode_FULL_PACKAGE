"use client";

import { memo } from "react";

type ConditionOption = {
  value: string;
  label: string;
};

const conditionOptions: ConditionOption[] = [
  { value: "neuf", label: "Neuf" },
  { value: "comme neuf", label: "Comme neuf" },
  { value: "bon etat", label: "Bon état" },
  { value: "usage", label: "Usagé" },
];

type ConditionFilterProps = {
  value?: string;
  onChange: (value?: string) => void;
};

const ConditionFilter = ({ value, onChange }: ConditionFilterProps) => {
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
        <span>Tous les états</span>
        <span
          className={`w-4 h-4 rounded-full border ${
            !value ? "bg-[#660033] border-[#660033]" : "border-neutral-400"
          }`}
        />
      </button>
      {conditionOptions.map((option) => {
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

export default memo(ConditionFilter);
