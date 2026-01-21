"use client";

import { Input } from "../ui/Input";
import { Button } from "../ui/Button";

interface SalesTabProps {
  shippingPrice: string;
  freeShippingThreshold: string;
  deliveryAvailable: boolean;
  pickupOnSite: boolean;
  paymentInPerson: boolean;
  paymentOnline: boolean;
  isSaving: boolean;
  hasSalesChanges: boolean;
  onShippingPriceChange: (value: string) => void;
  onFreeShippingThresholdChange: (value: string) => void;
  onDeliveryAvailableChange: (value: boolean) => void;
  onPickupOnSiteChange: (value: boolean) => void;
  onPaymentInPersonChange: (value: boolean) => void;
  onPaymentOnlineChange: (value: boolean) => void;
  onSave: () => void;
}

export default function SalesTab({
  shippingPrice,
  freeShippingThreshold,
  deliveryAvailable,
  pickupOnSite,
  paymentInPerson,
  paymentOnline,
  isSaving,
  hasSalesChanges,
  onShippingPriceChange,
  onFreeShippingThresholdChange,
  onDeliveryAvailableChange,
  onPickupOnSiteChange,
  onPaymentInPersonChange,
  onPaymentOnlineChange,
  onSave,
}: SalesTabProps) {
  return (
    <div className="space-y-6">
      <div>
        <p className="mb-2 text-sm font-semibold">Options de livraison</p>
        <div className="space-y-2 text-sm text-neutral-700">
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              className="h-4 w-4 accent-[#660033]"
              checked={deliveryAvailable}
              onChange={(event) => onDeliveryAvailableChange(event.target.checked)}
            />
            Livraison disponible
          </label>
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              className="h-4 w-4 accent-[#660033]"
              checked={pickupOnSite}
              onChange={(event) => onPickupOnSiteChange(event.target.checked)}
            />
            Retrait disponible
          </label>
        </div>
      </div>

      <div>
        <label className="text-sm font-semibold">Prix de livraison</label>
        <Input
          type="number"
          min="0"
          step="0.01"
          value={shippingPrice}
          disabled={!deliveryAvailable}
          onChange={(event) => onShippingPriceChange(event.target.value)}
        />
        {!deliveryAvailable && (
          <p className="mt-1 text-xs text-neutral-500">
            Activez la livraison pour renseigner le tarif.
          </p>
        )}
      </div>

      <div>
        <label className="text-sm font-semibold">
          Seuil de livraison gratuite
        </label>
        <Input
          type="number"
          min="0"
          step="0.01"
          value={freeShippingThreshold}
          disabled={!deliveryAvailable}
          onChange={(event) =>
            onFreeShippingThresholdChange(event.target.value)
          }
        />
      </div>

      <div>
        <p className="mb-2 text-sm font-semibold">
          Modes de paiement disponibles
        </p>
        <div className="space-y-2 text-sm text-neutral-700">
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              className="h-4 w-4 accent-[#660033]"
              checked={paymentInPerson}
              onChange={(event) => onPaymentInPersonChange(event.target.checked)}
            />
            Paiement en main propre
          </label>
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              className="h-4 w-4 accent-[#660033]"
              checked={paymentOnline}
              onChange={(event) => onPaymentOnlineChange(event.target.checked)}
            />
            Paiement en ligne
          </label>
        </div>
      </div>

      <div className="flex justify-end">
        <Button type="button" disabled={!hasSalesChanges || isSaving} onClick={onSave}>
          {isSaving ? "Enregistrement…" : "Enregistrer"}
        </Button>
      </div>
    </div>
  );
}
