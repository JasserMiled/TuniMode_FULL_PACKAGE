"use client";

import { createPortal } from "react-dom";
import { SizeSelector } from "./OptionSelector/SizeSelector";
import { SanitizedOption as SizeOption } from "./domain/cartRules";
import type { SanitizedOption as ColorOption } from "@/src/domain/colorOptions";
import ColorSelector from "@/src/components/colors/ColorSelector";

type AddToCartModalProps = {
  isOpen: boolean;
  isMounted: boolean;
  requiresSize: boolean;
  requiresColor: boolean;
  sizeOptions: SizeOption[];
  colorOptions: ColorOption[];
  selectedSize: string | null;
  selectedColor: string | null;
  modalError: string | null;
  isSubmitting: boolean;
  onClose: () => void;
  onConfirm: () => void;
  onSelectSize: (size: string | null) => void;
  onSelectColor: (color: string | null) => void;
};

export const AddToCartModal = ({
  isOpen,
  isMounted,
  requiresSize,
  requiresColor,
  sizeOptions,
  colorOptions,
  selectedSize,
  selectedColor,
  modalError,
  isSubmitting,
  onClose,
  onConfirm,
  onSelectSize,
  onSelectColor,
}: AddToCartModalProps) => {
  if (!isOpen || !isMounted) return null;

  return createPortal(
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-lg rounded-2xl border border-gray-200 bg-white shadow-xl">
        <div className="flex items-center justify-between border-b px-6 py-4">
          <h3 className="text-lg font-semibold">Ajouter au panier</h3>
          <button
            type="button"
            onClick={onClose}
            className="text-2xl leading-none hover:text-red-600"
            aria-label="Fermer"
          >
            ×
          </button>
        </div>

        <div className="space-y-5 p-6">
          {requiresSize && (
            <SizeSelector
              options={sizeOptions}
              selected={selectedSize}
              onSelect={onSelectSize}
            />
          )}

          {requiresColor && (
            <ColorSelector
              label="Couleur"
              options={colorOptions}
              selected={selectedColor}
              onSelect={onSelectColor}
            />
          )}

          {modalError && <p className="text-sm text-red-600">{modalError}</p>}

          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-gray-300 px-4 py-2 hover:bg-gray-100"
            >
              Annuler
            </button>
            <button
              type="button"
              onClick={onConfirm}
              disabled={isSubmitting}
              className="rounded-lg bg-green-600 px-5 py-2 font-medium text-white hover:bg-green-700 disabled:opacity-60"
            >
              {isSubmitting ? "Ajout..." : "Ajouter"}
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
};
