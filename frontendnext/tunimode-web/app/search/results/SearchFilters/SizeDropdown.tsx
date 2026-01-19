"use client";

import { useRef } from "react";

type Props = {
  options: string[];
  value: string[];
  onChange: (value: string[]) => void;
};

export default function SizeDropdown({ options, value, onChange }: Props) {
  const ref = useRef<HTMLDivElement | null>(null);

  const toggleSize = (size: string) => {
    onChange(
      value.includes(size)
        ? value.filter((s) => s !== size)
        : [...value, size]
    );
  };

  return (
    <section
      ref={ref}
      className="w-72 bg-white border border-neutral-200 rounded-xl shadow-xl max-h-[420px] overflow-y-auto"
    >
      {options.map((size) => {
        const checked = value.includes(size);
        return (
          <button
            key={size}
            onClick={() => toggleSize(size)}
            className="w-full flex items-center justify-between px-4 py-3 text-sm hover:bg-neutral-100"
          >
            <span>{size}</span>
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
