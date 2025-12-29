"use client";

import { memo } from "react";
import type { MouseEvent } from "react";
import clsx from "clsx";

type OfferActionButtonProps = {
  label: string;
  onClick: (event: MouseEvent<HTMLButtonElement>) => void;
  variant: "primary" | "danger" | "secondary";
  className?: string;
};

const variantClasses: Record<OfferActionButtonProps["variant"], string> = {
  primary: "bg-blue-600 text-white",
  danger: "border border-red-500 text-red-600",
  secondary: "border border-blue-500 text-blue-600",
};

function OfferActionButton({
  label,
  onClick,
  variant,
  className,
}: OfferActionButtonProps) {
  return (
    <button
      onClick={onClick}
      className={clsx(
        "px-3 py-1 rounded-lg text-sm font-medium",
        variantClasses[variant],
        className
      )}
    >
      {label}
    </button>
  );
}

export default memo(OfferActionButton);
