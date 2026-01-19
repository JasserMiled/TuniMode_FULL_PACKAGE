"use client";

import type { CityOption } from "@/src/services/listingsClient";

type Props = {
  options: CityOption[];
  value: number | null;
  onChange: (value: number | null) => void;
};

export default function CityDropdown({ options, value, onChange }: Props) {
  return (
    <section className="w-72 bg-white border border-neutral-200 rounded-xl shadow-xl max-h-[420px] overflow-y-auto">
      {options.map((city) => {
        const checked = value === city.id;

        return (
          <button
            key={city.id}
            onClick={(e) => {
              e.stopPropagation();   // ✅ empêche la remontée vers les pills
              onChange(city.id);
            }}
            className="w-full flex items-center justify-between px-4 py-3 text-sm hover:bg-neutral-100"
          >
            <span>{city.name}</span>
            <span
              className={`w-4 h-4 rounded-full border ${
                checked
                  ? "bg-[#660033] border-[#660033]"
                  : "border-neutral-400"
              }`}
            />
          </button>
        );
      })}
    </section>
  );
}
