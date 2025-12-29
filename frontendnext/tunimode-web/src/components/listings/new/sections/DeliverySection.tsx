"use client";

type DeliverySectionProps = {
  deliveryAvailable: boolean;
  pickupOnSite: boolean;
  acceptOffers: boolean;
  onDeliveryChange: (value: boolean) => void;
  onPickupChange: (value: boolean) => void;
  onAcceptOffersChange: (value: boolean) => void;
};

export default function DeliverySection({
  deliveryAvailable,
  pickupOnSite,
  acceptOffers,
  onDeliveryChange,
  onPickupChange,
  onAcceptOffersChange,
}: DeliverySectionProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      <div className="space-y-2">
        <label className="text-sm font-medium text-neutral-700">Livraison</label>
        <div className="flex items-center gap-2">
          <input
            id="delivery"
            type="checkbox"
            checked={deliveryAvailable}
            onChange={(e) => onDeliveryChange(e.target.checked)}
          />
          <label htmlFor="delivery" className="text-sm text-neutral-700">
            Livraison disponible
          </label>
        </div>
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium text-neutral-700">Retrait</label>
        <div className="flex items-center gap-2">
          <input
            id="pickup-on-site"
            type="checkbox"
            checked={pickupOnSite}
            onChange={(e) => onPickupChange(e.target.checked)}
          />
          <label htmlFor="pickup-on-site" className="text-sm text-neutral-700">
            Retrait disponible
          </label>
        </div>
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
