"use client";

import { MdClose } from "react-icons/md";

type QuickFiltersHeaderProps = {
  onClose: () => void;
};

export default function QuickFiltersHeader({
  onClose,
}: QuickFiltersHeaderProps) {
  return (
    <div className="flex items-center justify-between px-5 py-4 border-b border-neutral-200">
      <h2 className="text-base font-semibold text-neutral-900">Filtres rapides</h2>
      <button
        type="button"
        onClick={onClose}
        className="rounded-full p-1 text-neutral-500 hover:text-neutral-800 transition"
        aria-label="Fermer"
      >
        <MdClose className="h-5 w-5" />
      </button>
    </div>
  );
}
