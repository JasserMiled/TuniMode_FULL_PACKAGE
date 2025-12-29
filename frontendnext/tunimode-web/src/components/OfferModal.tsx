import React, { useMemo } from "react";
import { Listing } from "@/src/models/Listing";
import { sanitizeText } from "@/src/utils/sanitize";

type OfferModalProps = {
  isOpen: boolean;
  listing: Listing;
  quantity: number;
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => void;
  proposedTotal: number;
  setProposedTotal: (value: number) => void;
  onQuantityChange: (value: number) => void;
  defaultTotal: number;
  minimumTotal: number;
  errorMessage?: string | null;
  isSubmitting?: boolean;
  selectedSize: string | null;
  selectedColor: string | null;
  setSelectedSize: (value: string | null) => void;
  setSelectedColor: (value: string | null) => void;
  deliveryMode: "retrait" | "livraison";
  setDeliveryMode: (value: "retrait" | "livraison") => void;
  deliveryAddress: string;
  setDeliveryAddress: (value: string) => void;
  deliveryPhone: string;
  setDeliveryPhone: (value: string) => void;
  hasProfileContact: boolean;
  useProfileContact: boolean;
  toggleProfileContact: (checked: boolean) => void;
};

const OfferModal: React.FC<OfferModalProps> = ({
  isOpen,
  listing,
  quantity,
  onClose,
  onSubmit,
  proposedTotal,
  setProposedTotal,
  onQuantityChange,
  defaultTotal,
  minimumTotal,
  errorMessage,
  isSubmitting = false,
  selectedSize,
  selectedColor,
  setSelectedSize,
  setSelectedColor,
  deliveryMode,
  setDeliveryMode,
  deliveryAddress,
  setDeliveryAddress,
  deliveryPhone,
  setDeliveryPhone,
  hasProfileContact,
  useProfileContact,
  toggleProfileContact,
}) => {
  const sanitizedTitle = sanitizeText(listing.title);
  const unitPrice = useMemo(() => Number(listing.price) || 0, [listing.price]);
  const sanitizedSizes = listing.sizes?.map((size) => ({
    raw: size,
    label: sanitizeText(size),
  }));
  const sanitizedColors = listing.colors?.map((color) => ({
    raw: color,
    label: sanitizeText(color),
  }));
  const canPickupOnSite = listing.pickupOnSite;
  const canDeliver = listing.deliveryAvailable;

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-xl border border-gray-200">
        <div className="flex items-center justify-between px-6 py-4 border-b">
          <h3 className="text-lg font-semibold">Faire une offre</h3>
          <button
            type="button"
            onClick={onClose}
            className="text-2xl leading-none hover:text-red-600"
            aria-label="Fermer la fenêtre d'offre"
          >
            ×
          </button>
        </div>

        <form onSubmit={onSubmit} className="p-6 space-y-5">
          <div className="space-y-1">
            <p className="text-sm text-gray-600">Article</p>
            <p className="font-semibold text-gray-900">{sanitizedTitle || "Annonce"}</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="block text-sm font-medium">Quantité</label>
              <input
                type="number"
                min={1}
                value={quantity}
                onChange={(e) => onQuantityChange(Math.max(1, Number(e.target.value) || 1))}
                className="w-full rounded-lg border border-gray-300 px-3 py-2"
              />
            </div>

            <div className="space-y-1">
              <p className="text-sm text-gray-600">Prix unitaire</p>
              <p className="font-semibold text-gray-900">{unitPrice.toFixed(2)} TND</p>
            </div>
          </div>

          {sanitizedSizes?.length ? (
            <div className="space-y-2">
              <p className="text-sm font-medium">Taille</p>
              <div className="flex flex-wrap gap-2">
                {sanitizedSizes.map((size) => (
                  <label
                    key={size.raw}
                    className={`px-4 py-2 rounded-lg border cursor-pointer transition ${
                      selectedSize === size.raw
                        ? "bg-blue-50 border-blue-500 text-blue-700"
                        : "bg-white border-gray-300"
                    }`}
                  >
                    <input
                      type="radio"
                      name="size"
                      value={size.raw}
                      checked={selectedSize === size.raw}
                      onChange={() => setSelectedSize(size.raw)}
                      className="hidden"
                    />
                    {size.label}
                  </label>
                ))}
              </div>
            </div>
          ) : null}

          {sanitizedColors?.length ? (
            <div className="space-y-2">
              <p className="text-sm font-medium">Couleur</p>
              <div className="flex flex-wrap gap-2">
                {sanitizedColors.map((color) => (
                  <label
                    key={color.raw}
                    className={`px-4 py-2 rounded-lg border cursor-pointer transition ${
                      selectedColor === color.raw
                        ? "bg-blue-50 border-blue-500 text-blue-700"
                        : "bg-white border-gray-300"
                    }`}
                  >
                    <input
                      type="radio"
                      name="color"
                      value={color.raw}
                      checked={selectedColor === color.raw}
                      onChange={() => setSelectedColor(color.raw)}
                      className="hidden"
                    />
                    {color.label}
                  </label>
                ))}
              </div>
            </div>
          ) : null}

          <div className="space-y-2">
            <p className="text-sm font-medium">Mode de livraison</p>
            {canPickupOnSite || canDeliver ? (
              <div className="flex gap-4">
                {canPickupOnSite && (
                  <label className="flex items-center gap-2">
                    <input
                      type="radio"
                      name="deliveryMode"
                      value="retrait"
                      checked={deliveryMode === "retrait"}
                      onChange={() => setDeliveryMode("retrait")}
                    />
                    <span>Retrait</span>
                  </label>
                )}
                {canDeliver && (
                  <label className="flex items-center gap-2">
                    <input
                      type="radio"
                      name="deliveryMode"
                      value="livraison"
                      checked={deliveryMode === "livraison"}
                      onChange={() => setDeliveryMode("livraison")}
                    />
                    <span>Livraison</span>
                  </label>
                )}
              </div>
            ) : (
              <p className="text-sm text-red-600">
                Aucun mode de livraison ou retrait disponible.
              </p>
            )}
          </div>

          {deliveryMode === "livraison" && (
            <div className="space-y-4 border rounded-xl p-4 bg-gray-50 border-gray-200">
              <div className="space-y-1">
                <label className="block text-sm font-medium">Adresse</label>
                <input
                  type="text"
                  value={deliveryAddress}
                  onChange={(e) => setDeliveryAddress(e.target.value)}
                  placeholder="Saisissez votre adresse"
                  className="w-full rounded-lg border border-gray-300 px-3 py-2"
                />
              </div>
              <div className="space-y-1">
                <label className="block text-sm font-medium">Téléphone</label>
                <input
                  type="tel"
                  value={deliveryPhone}
                  onChange={(e) => setDeliveryPhone(e.target.value)}
                  placeholder="Saisissez votre numéro"
                  className="w-full rounded-lg border border-gray-300 px-3 py-2"
                />
              </div>

              {hasProfileContact && (
                <label className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={useProfileContact}
                    onChange={(e) => toggleProfileContact(e.target.checked)}
                  />
                  <span>Utiliser l'adresse et le téléphone par défaut du profil</span>
                </label>
              )}
            </div>
          )}

          <div className="rounded-xl border border-gray-200 bg-gray-50 p-4 space-y-2">
            <div className="flex justify-between text-sm">
              <span>Total par défaut</span>
              <span className="font-semibold">{defaultTotal.toFixed(2)} TND</span>
            </div>
            <div className="flex justify-between text-sm text-gray-700">
              <span>Prix minimum autorisé (70%)</span>
              <span className="font-semibold text-orange-700">
                {minimumTotal.toFixed(2)} TND
              </span>
            </div>
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-medium">
              Prix total proposé (pour la commande)
            </label>
            <input
              type="number"
              min={0}
              step="0.01"
              value={proposedTotal}
              onChange={(e) => setProposedTotal(Number(e.target.value) || 0)}
              className="w-full rounded-lg border border-gray-300 px-3 py-2"
            />
            <p className="text-xs text-gray-600">
              Le prix proposé doit être supérieur ou égal à 70% du prix total par défaut.
            </p>
            {errorMessage && <p className="text-sm text-red-600">{errorMessage}</p>}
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
              {isSubmitting ? "Validation..." : "Proposer ce prix"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default OfferModal;
