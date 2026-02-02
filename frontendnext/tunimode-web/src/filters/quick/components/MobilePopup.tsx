"use client";

import type { ReactNode } from "react";
import { MdClose } from "react-icons/md";

type MobilePopupProps = {
  title: string;
  open: boolean;
  onClose: () => void;
  onApply: () => void;
  children: ReactNode;
};

export default function MobilePopup({
  title,
  open,
  onClose,
  onApply,
  children,
}: MobilePopupProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end bg-black/50"
      onClick={(event) => event.stopPropagation()}
    >
      <div
        className="w-full rounded-t-2xl bg-white shadow-xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-neutral-200 px-5 py-4">
          <h3 className="text-base font-semibold text-neutral-900">{title}</h3>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-1 text-neutral-500 hover:text-neutral-800 transition"
            aria-label="Fermer"
          >
            <MdClose className="h-5 w-5" />
          </button>
        </div>
        <div className="max-h-[60vh] overflow-y-auto px-5 py-4">{children}</div>
        <div className="flex items-center justify-end gap-3 border-t border-neutral-200 px-5 py-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-neutral-300 px-4 py-2 text-sm font-semibold text-neutral-700"
          >
            Annuler
          </button>
          <button
            type="button"
            onClick={onApply}
            className="rounded-lg bg-neutral-900 px-4 py-2 text-sm font-semibold text-white"
          >
            Appliquer
          </button>
        </div>
      </div>
    </div>
  );
}
