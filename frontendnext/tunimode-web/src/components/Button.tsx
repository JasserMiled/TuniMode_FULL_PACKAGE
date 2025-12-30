"use client";

import { useState } from "react";
import { colors } from "@/src/styles/theme";

type ButtonVariant = "primary" | "secondary" | "success" | "warning" | "error";
type ButtonSize = "sm" | "md" | "lg";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  width?: string | number;
  height?: string | number;
  fullWidth?: boolean;
  className?: string; // ← IMPORTANT
  children: React.ReactNode;
}

const getStyles = (variant: ButtonVariant, size: ButtonSize, hover: boolean) => {
const sizes = {
  sm: { padding: "6px 14px", fontSize: "14px" },
  md: { padding: "10px 18px", fontSize: "16px" },
  lg: { padding: "14px 26px", fontSize: "18px" },
};

  const variants = {
    primary: {
      backgroundColor: hover ? "#520028" : colors.primary,
      color: "#fff",
      border: "none",
    },
secondary: {
  backgroundColor: hover ? "rgba(2, 90, 159, 0.08)" : "transparent",
  color: colors.secondary,
  border: `1.5px solid ${colors.secondary}`,
},
    success: {
      backgroundColor: hover ? "#095724" : colors.success,
      color: "#fff",
      border: "none",
    },
    warning: {
      backgroundColor: hover ? "#FFA726" : colors.warning,
      color: "#fff",
      border: "none",
    },
    error: {
      backgroundColor: hover ? "#b30919" : colors.error,
      color: "#fff",
      border: "none",
    },
  };

  return {
    borderRadius: "4px",
    fontWeight: 400,
    cursor: "pointer",
    transition: "background-color 0.15s ease, opacity 0.15s ease",
    ...sizes[size],
    ...variants[variant],
  };
};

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

  return (
    <button
      {...props}
      className={className} // ← TAILWIND SUPPORT TOTAL
      disabled={disabled}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        ...getStyles(variant, size, hovered && !disabled),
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
