"use client";

import { useEffect, useRef, useState } from "react";

type Props = {
  options: string[];
  value: string[];
  onChange: (v: string[]) => void;

  placeholder?: string;
  disabled?: boolean;
  autoOpen?: boolean;
};

export default function SizeMultiSelect({
  options,
  value,
  onChange,
  placeholder = "Toutes",
  disabled = false,
  autoOpen = false,
}: Props) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement | null>(null);

  // fermer au clic extérieur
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

  const toggleSize = (size: string) => {
    onChange(
      value.includes(size)
        ? value.filter((s) => s !== size)
        : [...value, size]
    );
  };

  const label =
    value.length === 0 ? placeholder : `${value.length} taille(s)`;

  return (
    <div ref={rootRef} className="relative">
      {/* Bouton style select */}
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
          <div className="max-h-52 overflow-y-auto py-1">
            {options.map((s) => {
              const checked = value.includes(s);
              return (
                <button
                  key={s}
                  type="button"
                  onClick={() => toggleSize(s)}
                  className="w-full px-3 py-2 text-sm flex items-center gap-2 hover:bg-neutral-100"
                >
                  <input
                    type="checkbox"
                    readOnly
                    checked={checked}
                    className="pointer-events-none"
                  />
                  <span className="text-neutral-800">{s}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
