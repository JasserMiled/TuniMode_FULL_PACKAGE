import React from "react";

type Props = {
  viewLabel: string;
  onMove: (direction: -1 | 1) => void;
};

export default function OrdersPeriodNavigator({ viewLabel, onMove }: Props) {
  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        onClick={() => onMove(-1)}
        className="rounded-md border border-neutral-200 bg-white px-2 py-1 text-sm text-neutral-600 hover:bg-neutral-50"
        aria-label="Période précédente"
      >
        ←
      </button>
      <span className="text-sm font-medium text-neutral-700">{viewLabel}</span>
      <button
        type="button"
        onClick={() => onMove(1)}
        className="rounded-md border border-neutral-200 bg-white px-2 py-1 text-sm text-neutral-600 hover:bg-neutral-50"
        aria-label="Période suivante"
      >
        →
      </button>
    </div>
  );
}
