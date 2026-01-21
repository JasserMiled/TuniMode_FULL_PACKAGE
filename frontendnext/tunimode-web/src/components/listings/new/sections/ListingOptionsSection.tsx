"use client";

type ListingOptionsSectionProps = {
  acceptOffers: boolean;
  onAcceptOffersChange: (value: boolean) => void;
};

export default function ListingOptionsSection({
  acceptOffers,
  onAcceptOffersChange,
}: ListingOptionsSectionProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div className="space-y-2">
        <label className="text-sm font-medium text-neutral-700">Réception</label>
        <p className="text-sm text-neutral-600">
          Les options de livraison et de retrait sont définies dans les paramètres
          du compte vendeur.
        </p>
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium text-neutral-700">Offres</label>
        <div className="flex items-center gap-2">
          <input
            id="accept-offers"
            type="checkbox"
            checked={acceptOffers}
            onChange={(e) => onAcceptOffersChange(e.target.checked)}
          />
          <label htmlFor="accept-offers" className="text-sm text-neutral-700">
            Accepte les offres
          </label>
        </div>
      </div>
    </div>
  );
}
