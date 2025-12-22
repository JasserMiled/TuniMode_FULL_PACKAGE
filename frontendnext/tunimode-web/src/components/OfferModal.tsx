import React, { useMemo } from "react";
import { Listing } from "@/src/models/Listing";
import { sanitizeText } from "@/src/utils/sanitize";

type OfferModalProps = {
  isOpen: boolean;
  listing: Listing;
  quantity: number;
  amount: number;
  note: string;
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => void;
  setQuantity: (value: number) => void;
  setAmount: (value: number) => void;
  setNote: (value: string) => void;
  isSubmitting: boolean;
};

const OfferModal: React.FC<OfferModalProps> = ({
  isOpen,
  listing,
  quantity,
  amount,
  note,
  onClose,
  onSubmit,
  setQuantity,
  setAmount,
  setNote,
  isSubmitting,
}) => {
  if (!isOpen) return null;

  const sanitizedTitle = sanitizeText(listing.title);

  const totals = useMemo(() => {
    const total = Math.max(listing.price * quantity, 0);
    const minimum = Number((total * 0.3).toFixed(2));
    return { total, minimum };
  }, [listing.price, quantity]);

  return (
    <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg border border-gray-200">
        <div className="flex items-center justify-between px-6 py-4 border-b">
          <h3 className="text-lg font-semibold">Faire une offre</h3>
          <button
            type="button"
            onClick={onClose}
            className="text-2xl leading-none hover:text-red-600"
            aria-label="Fermer l'offre"
          >
            ×
          </button>
        </div>

        <form onSubmit={onSubmit} className="p-6 space-y-5">
          <div className="space-y-1">
            <p className="text-sm text-neutral-600">{sanitizedTitle}</p>
            <p className="text-sm text-neutral-600">
              Prix unitaire: <span className="font-semibold">{listing.price} DT</span>
            </p>
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-medium">Quantité</label>
            <input
              type="number"
              min={1}
              value={quantity}
              onChange={(e) => setQuantity(Math.max(1, Number(e.target.value) || 1))}
              className="w-full rounded-lg border border-gray-300 px-3 py-2"
            />
          </div>

          <div className="space-y-1">
            <label className="block text-sm font-medium">Montant proposé</label>
            <input
              type="number"
              min={0}
              step="0.01"
              value={amount}
              onChange={(e) => setAmount(Math.max(0, Number(e.target.value) || 0))}
              className="w-full rounded-lg border border-gray-300 px-3 py-2"
            />
            <p className="text-xs text-neutral-600">
              Montant minimum accepté: {totals.minimum.toFixed(2)} DT (30% du total initial)
            </p>
            <p className="text-xs text-neutral-600">
              Total initial: {totals.total.toFixed(2)} DT
            </p>
          </div>

          <div className="space-y-1">
            <label className="block text-sm font-medium">Message (optionnel)</label>
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="w-full rounded-lg border border-gray-300 px-3 py-2"
              rows={3}
              placeholder="Ajoutez un message pour le vendeur"
            />
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg border border-gray-300 hover:bg-gray-100"
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-5 py-2 rounded-lg bg-blue-600 text-white font-medium hover:bg-blue-700 disabled:opacity-60"
            >
              {isSubmitting ? "Envoi..." : "Envoyer l'offre"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default OfferModal;
