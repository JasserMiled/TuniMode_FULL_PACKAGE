"use client";

import React from "react";

export type ColorOption = {
  label: string;
  value: string;        // ex: "blue", "green", "yellow"
  bgClass: string;      // ex: "bg-blue-500"
  disabled?: boolean;
};

type ColorTilesProps = {
  label?: string;
  options: ColorOption[];
  selected: string | null;
  onChange: (value: string) => void;
};

export default function ColorTiles({
  label = "Couleur",
  options,
  selected,
  onChange,
}: ColorTilesProps) {
  return (
    <div className="space-y-2">
      <div className="text-sm font-medium text-neutral-700">{label}</div>

      <div className="flex flex-wrap gap-3">
        {options.map((opt) => {
          const isActive = selected === opt.value;

          return (
            <button
              key={opt.value}
              type="button"
              disabled={opt.disabled}
              onClick={() => !opt.disabled && onChange(opt.value)}
              aria-label={opt.label}
              className={[
                "p-1 rounded-md transition",
                opt.disabled
                  ? "opacity-40 cursor-not-allowed"
                  : "cursor-pointer",
                isActive
                  ? "ring-2 ring-neutral-300 ring-offset-2"
                  : "ring-0",
              ].join(" ")}
            >
              {/* CARRÉ COLORÉ */}
              <span
                className={[
                  "block w-8 h-8 rounded-sm border border-neutral-200",
                  opt.bgClass,
                ].join(" ")}
              />
            </button>
          );
        })}
      </div>
    </div>
  );
}
