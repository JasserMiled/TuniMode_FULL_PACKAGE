"use client";

import Button from "@/src/components/Button";

type PermanentDeleteModalProps = {
  open: boolean;
  listingTitle?: string | null;
  onClose: () => void;
  onConfirm: () => void;
  isDeleting: boolean;
};

export default function PermanentDeleteModal({
  open,
  listingTitle,
  onClose,
  onConfirm,
  isDeleting,
}: PermanentDeleteModalProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4">
      <div className="w-full max-w-lg rounded-2xl bg-white shadow-2xl border border-neutral-200">
        <div className="p-6 space-y-4">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-sm font-semibold text-red-600">Suppression définitive</p>
              <h2 className="text-xl font-semibold text-neutral-900">
                Confirmer la suppression
              </h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="rounded-full bg-neutral-100 px-3 py-1 text-sm text-neutral-600 hover:bg-neutral-200"
              aria-label="Fermer la fenêtre"
            >
              ✕
            </button>
          </div>

          <div className="space-y-2 text-sm text-neutral-700">
            <p>
              Cette action supprimera définitivement{" "}
              <span className="font-semibold">
                {listingTitle ? `"${listingTitle}"` : "cette annonce"}
              </span>{" "}
              et ses données. Elle ne pourra pas être récupérée.
            </p>
            <p>Voulez-vous vraiment continuer ?</p>
          </div>

          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <Button
              type="button"
              variant="secondary"
              onClick={onClose}
              className="w-full sm:w-auto"
              disabled={isDeleting}
            >
              Annuler
            </Button>
            <Button
              type="button"
              variant="error"
              onClick={onConfirm}
              className="w-full sm:w-auto"
              disabled={isDeleting}
            >
              {isDeleting ? "Suppression..." : "Delete Permanently"}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
