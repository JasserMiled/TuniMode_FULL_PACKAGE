"use client";

import type { Color } from "@/src/models/Color";

type Props = {
  options: Color[];
  value: number[];
  onChange: (value: number[]) => void;
};

export default function ColorDropdown({ options, value, onChange }: Props) {
  const toggleColor = (id: number) => {
    onChange(
      value.includes(id)
        ? value.filter((c) => c !== id)
        : [...value, id]
    );
  };

  return (
    <section className="w-72 bg-white border border-neutral-200 rounded-xl shadow-xl max-h-[420px] overflow-y-auto">
      {options.map((c) => {
        const checked = value.includes(c.id);
        return (
          <button
            key={c.id}
            onClick={() => toggleColor(c.id)}
            className="w-full flex items-center justify-between px-4 py-3 text-sm hover:bg-neutral-100"
          >
            <div className="flex items-center gap-3">
              <span
                className="w-4 h-4 rounded-full border"
                style={{ backgroundColor: c.hex_code || "#f3f4f6" }}
              />
              <span>{c.name}</span>
            </div>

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
