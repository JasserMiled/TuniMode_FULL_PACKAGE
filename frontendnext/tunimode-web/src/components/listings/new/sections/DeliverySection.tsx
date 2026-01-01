"use client";

type DeliverySectionProps = {
  deliveryAvailable: boolean;
  deliveryPrice: string;
  pickupOnSite: boolean;
  acceptOffers: boolean;
  onDeliveryChange: (value: boolean) => void;
  onDeliveryPriceChange: (value: string) => void;
  onPickupChange: (value: boolean) => void;
  onAcceptOffersChange: (value: boolean) => void;
};

export default function DeliverySection({
  deliveryAvailable,
  deliveryPrice,
  pickupOnSite,
  acceptOffers,
  onDeliveryChange,
  onDeliveryPriceChange,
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
        {deliveryAvailable && (
          <div className="mt-2">
            <label
              htmlFor="delivery-price"
              className="text-sm font-medium text-neutral-700"
            >
              Prix de livraison (DT)
            </label>
            <input
              id="delivery-price"
              type="number"
              min="0"
              step="0.01"
              value={deliveryPrice}
              onChange={(e) => onDeliveryPriceChange(e.target.value)}
              className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
            />
          </div>
        )}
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
