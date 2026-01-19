"use client";

import { useEffect, useRef, useState } from "react";
import type { Color } from "@/src/models/Color";

type Props = {
  options?: Color[];          // sécurisé
  value: number[];
  onChange: (v: number[]) => void;
  disabled?: boolean;
  autoOpen?: boolean;
  hideButton?: boolean;
};

export default function ColorMultiSelect({
  options = [],              // valeur par défaut
  value,
  onChange,
  disabled = false,
  autoOpen = false,
  hideButton = false,
}: Props) {
  const [open, setOpen] = useState(autoOpen || hideButton);
  const rootRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (hideButton) return;

    const onDocClick = (e: MouseEvent) => {
      if (!rootRef.current) return;
      if (rootRef.current.contains(e.target as Node)) return;
      setOpen(false);
    };
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, [hideButton]);

  useEffect(() => {
    if ((autoOpen || hideButton) && !disabled) {
      setOpen(true);
    }
  }, [autoOpen, hideButton, disabled]);

  const toggleColor = (id: number) => {
    onChange(
      value.includes(id) ? value.filter((c) => c !== id) : [...value, id]
    );
  };

  if (!options.length) {
    return <p className="text-sm text-neutral-500">Chargement des couleurs…</p>;
  }

  return (
    <div ref={rootRef} className="relative">
      {!hideButton && (
        <button
          type="button"
          disabled={disabled}
          onClick={() => setOpen((o) => !o)}
          className="w-full border border-neutral-300 rounded-md px-3 py-2 text-sm bg-white flex items-center justify-between"
        >
          <span className="text-neutral-700">Toutes</span>
          <span className="text-neutral-400">▾</span>
        </button>
      )}

      {open && !disabled && (
        <div className="z-20 mt-1 w-full bg-white border border-neutral-300 rounded-md shadow">
          <div className="max-h-52 overflow-y-auto py-1">
            {options.map((c) => {
              const checked = value.includes(c.id);
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => toggleColor(c.id)}
                  className="w-full px-3 py-2 text-sm flex items-center gap-2 hover:bg-neutral-100"
                >
                  <input type="checkbox" readOnly checked={checked} />
                  <span
                    className="w-3 h-3 rounded-full border"
                    style={{ backgroundColor: c.hex_code || "#f3f4f6" }}
                  />
                  <span>{c.name}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
