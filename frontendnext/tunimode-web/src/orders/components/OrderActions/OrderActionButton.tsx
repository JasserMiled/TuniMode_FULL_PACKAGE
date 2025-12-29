"use client";

import { memo, type MouseEvent } from "react";
import type { ActionVariant } from "../domain/orderWorkflow";

const variantClasses: Record<ActionVariant, string> = {
  primary: "bg-blue-600 text-white",
  danger: "border border-red-500 text-red-600",
  secondary: "border border-orange-500 text-orange-600",
};

type Props = {
  label: string;
  variant: ActionVariant;
  onClick: (event: MouseEvent<HTMLButtonElement>) => void;
};

const OrderActionButton = memo(function OrderActionButton({
  label,
  variant,
  onClick,
}: Props) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`${variantClasses[variant]} px-3 py-1 rounded-lg`}
    >
      {label}
    </button>
  );
});

export default OrderActionButton;
