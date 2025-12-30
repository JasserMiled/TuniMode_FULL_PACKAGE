"use client";

import React, { useState } from "react";
import { colors } from "@/src/styles/theme";

/* =======================
   TYPES
======================= */

type ButtonVariant =
  | "primary"
  | "secondary"
  | "success"
  | "warning"
  | "error"
  | "black";

type ButtonSize = "sm" | "md" | "lg";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  width?: string | number;
  height?: string | number;
  fullWidth?: boolean;
  className?: string;
  children: React.ReactNode;
}

/* =======================
   BLACK PALETTE
======================= */

const blackBase = "#121212";
const blackHover = "#1E1E1E";
const blackActive = "#2A2A2A";

/* =======================
   COLOR HELPERS
======================= */

// HEX → RGB
const hexToRgb = (hex: string) => {
  const num = parseInt(hex.replace("#", ""), 16);
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255,
  };
};

// Lighten / Darken
const adjustColor = (hex: string, amount: number) => {
  const { r, g, b } = hexToRgb(hex);

  return `rgb(
    ${Math.min(255, Math.max(0, r + amount))},
    ${Math.min(255, Math.max(0, g + amount))},
    ${Math.min(255, Math.max(0, b + amount))}
  )`;
};

// Gradient background
const gradient = (base: string, hover: boolean) =>
  `linear-gradient(
    135deg,
    ${hover ? adjustColor(base, -25) : base},
    ${adjustColor(base, 55)}
  )`;

// Colored shadow
const coloredShadow = (base: string, hover: boolean) => {
  const { r, g, b } = hexToRgb(base);
  return `0 10px ${hover ? 18 : 9}px ${hover ? -1 : -2}px rgba(${r},${g},${b},${
    hover ? 0.25 : 0.1
  })`;
};

/* =======================
   STYLES
======================= */

const getStyles = (
  variant: ButtonVariant,
  size: ButtonSize,
  hover: boolean,
  active: boolean
) => {
  const sizes = {
    sm: { padding: "6px 14px", fontSize: "14px" },
    md: { padding: "10px 20px", fontSize: "16px" },
    lg: { padding: "14px 28px", fontSize: "18px" },
  };

  const variantColors: Record<ButtonVariant, string> = {
    primary: colors.primary,
    secondary: colors.secondary,
    success: colors.success,
    warning: colors.warning,
    error: colors.error,
    black: blackBase,
  };

  const baseColor = variantColors[variant];

  const variants = {
    primary: {
      background: gradient(baseColor, hover),
      color: "#fff",
      border: "none",
    },

    secondary: {
      background: hover
        ? `linear-gradient(
            135deg,
            rgba(102, 0, 51, 0.06),
            rgba(102, 0, 51, 0.12)
          )`
        : "transparent",
      color: baseColor,
      border: `1.5px solid ${baseColor}`,
    },

    success: {
      background: gradient(baseColor, hover),
      color: "#fff",
      border: "none",
    },

    warning: {
      background: gradient(baseColor, hover),
      color: "#fff",
      border: "none",
    },

    error: {
      background: gradient(baseColor, hover),
      color: "#fff",
      border: "none",
    },

    black: {
      backgroundColor: active
        ? blackActive
        : hover
        ? blackHover
        : blackBase,
      color: "#fff",
      border: "1px solid #2F2F2F",
    },
  };

  return {
    borderRadius: "8px",
    fontWeight: 500,
    transition: "all 0.25s ease",
    boxShadow:
      variant === "black"
        ? hover
          ? "0 10px 24px rgba(0,0,0,0.45)"
          : "0 6px 14px rgba(0,0,0,0.3)"
        : coloredShadow(baseColor, hover),
    ...sizes[size],
    ...variants[variant],
  };
};

/* =======================
   COMPONENT
======================= */

export default function Button({
  variant = "primary",
  size = "md",
  width,
  height,
  fullWidth = false,
  disabled,
  className = "",
  children,
  ...props
}: ButtonProps) {
  const [hovered, setHovered] = useState(false);
  const [active, setActive] = useState(false);

  return (
    <button
      {...props}
      disabled={disabled}
      className={className}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => {
        setHovered(false);
        setActive(false);
      }}
      onMouseDown={() => setActive(true)}
      onMouseUp={() => setActive(false)}
      style={{
        ...getStyles(variant, size, hovered && !disabled, active && !disabled),
        width: fullWidth ? "100%" : width,
        height,
        opacity: disabled ? 0.6 : 1,
        cursor: disabled ? "not-allowed" : "pointer",
      }}
    >
      {children}
    </button>
  );
}
