"use client";

import { useEffect, useRef, useState } from "react";
import type { Color } from "@/src/models/Color";

type Props = {
  options: Color[];
  value: number[];
  onChange: (v: number[]) => void;

  placeholder?: string; // ex: "Toutes"
  disabled?: boolean;
  autoOpen?: boolean;
};

export default function ColorMultiSelect({
  options,
  value,
  onChange,
  placeholder = "Toutes",
  disabled = false,
  autoOpen = false,
}: Props) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement | null>(null);

  // Fermer au clic extérieur
  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (!rootRef.current) return;
      if (rootRef.current.contains(e.target as Node)) return;
      setOpen(false);
    };
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);

  useEffect(() => {
    if (autoOpen && !disabled) {
      setOpen(true);
    }
  }, [autoOpen, disabled]);

  const toggleColor = (id: number) => {
    onChange(
      value.includes(id) ? value.filter((c) => c !== id) : [...value, id]
    );
  };

  const label =
    value.length === 0 ? placeholder : `${value.length} couleur(s)`;

  return (
    <div ref={rootRef} className="relative">
      {/* Bouton style select (comme Livraison) */}
      <button
        type="button"
        disabled={disabled}
        onClick={() => setOpen((o) => !o)}
        className={`w-full border border-neutral-300 rounded-md px-3 py-2 text-sm bg-white flex items-center justify-between ${
          disabled ? "opacity-60 cursor-not-allowed" : ""
        }`}
      >
        <span className="text-neutral-700">{label}</span>
        <span className="text-neutral-400">▾</span>
      </button>

      {/* Dropdown */}
      {open && !disabled && (
        <div className="absolute z-20 mt-1 w-full bg-white border border-neutral-300 rounded-md shadow">

          {/* Liste */}
          <div className="max-h-52 overflow-y-auto py-1">
            {options.map((c) => {
              const checked = value.includes(c.id);
              return (
                <button
                  key={`${c.id}-${c.name}`}
                  type="button"
                  onClick={() => toggleColor(c.id)}
                  className="w-full px-3 py-2 text-sm flex items-center gap-2 hover:bg-neutral-100"
                >
                  <input
                    type="checkbox"
                    readOnly
                    checked={checked}
                    className="pointer-events-none"
                  />
                  <span
                    className="w-3 h-3 rounded-full border border-neutral-300"
                    style={{ backgroundColor: c.hex_code || "#f3f4f6" }}
                  />
                  <span className="text-neutral-800">{c.name}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
