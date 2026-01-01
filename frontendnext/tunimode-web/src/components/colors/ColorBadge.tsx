"use client";

import type { Color } from "@/src/models/Color";

type ColorBadgeProps = {
  color: Color | null;
  size?: "sm" | "md";
  showLabel?: boolean;
  className?: string;
};

const sizeStyles = {
  sm: "h-3 w-3",
  md: "h-4 w-4",
};

export default function ColorBadge({
  color,
  size = "sm",
  showLabel = true,
  className = "",
}: ColorBadgeProps) {
  if (!color) return null;

  return (
    <span className={`inline-flex items-center gap-2 ${className}`}>
      <span
        className={`inline-block rounded-full border border-gray-300 ${sizeStyles[size]}`}
        style={{ backgroundColor: color.hex_code || "#f3f4f6" }}
        aria-hidden="false"
      />
      {showLabel && <span className="text-sm text-gray-600">{color.name}</span>}
      <span className="sr-only">Couleur: {color.name}</span>
    </span>
  );
}
