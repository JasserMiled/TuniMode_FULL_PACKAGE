"use client";

import type { ReactNode } from "react";

type MobileFieldTriggerProps = {
  label: string;
  value?: ReactNode;
  onClick: () => void;
};

export default function MobileFieldTrigger({
  label,
  value,
  onClick,
}: MobileFieldTriggerProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="w-full rounded-lg border border-neutral-200 bg-white px-4 py-3 text-left shadow-sm"
    >
      <div className="flex items-center justify-between gap-4">
        <span className="text-sm font-semibold text-neutral-900">{label}</span>
        {value && (
          <span className="text-sm text-neutral-600 truncate">{value}</span>
        )}
      </div>
    </button>
  );
}
