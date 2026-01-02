"use client";

import { memo, useMemo, useState } from "react";
import { DeliveryMode } from "../domain/delivery";
import { DeliveryState } from "../hooks/useCartDelivery";

type DeliveryOption = {
  value: "retrait" | "livraison";
  label: string;
};

type DeliverySectionProps = {
  options: DeliveryOption[];
  selected: boolean;
  deliveryState: DeliveryState;
  deliveryError: string | null;
  sellerLabel?: string;
  shippingPrice: number;
  freeShippingThreshold: number | null;
  sellerSubtotal: number;
  hasProfileContact: boolean;
  profileAddress?: string | null;
  profilePhone?: string | null;
  onUpdateDelivery: (partial: Partial<DeliveryState>) => void;
};

const DeliverySection = ({
  options,
  selected,
  deliveryState,
  deliveryError,
  sellerLabel,
  shippingPrice,
  freeShippingThreshold,
  sellerSubtotal,
  hasProfileContact,
  profileAddress,
  profilePhone,
  onUpdateDelivery,
}: DeliverySectionProps) => {
  const [useProfileContact, setUseProfileContact] = useState(false);

  const showDeliveryInputs = deliveryState.mode === "livraison";
  const showProfileToggle = hasProfileContact && showDeliveryInputs;
  const isFreeShipping =
    freeShippingThreshold !== null && sellerSubtotal >= freeShippingThreshold;
  const shippingAmount = isFreeShipping ? 0 : shippingPrice;
  const formattedShippingAmount = shippingAmount.toFixed(2);

  const modeOptions = useMemo(() => {
    return options.length > 0 ? options : [{ value: "retrait", label: "Retrait" }];
  }, [options]);

  const handleModeChange = (value: DeliveryMode) => {
    onUpdateDelivery({ mode: value });
  };

  const handleProfileToggle = (checked: boolean) => {
    setUseProfileContact(checked);
    if (checked) {
      onUpdateDelivery({
        address: profileAddress ?? "",
        phone: profilePhone ?? "",
      });
    }
  };

  return (
    <div className="mt-1 space-y-1">
      {sellerLabel && (
        <p className="text-sm font-semibold text-gray-700">{sellerLabel}</p>
      )}
      <label className="block text-sm font-medium text-gray-500">
        Mode de livraison
      </label>
      <select
        value={deliveryState.mode}
        onChange={(event) => handleModeChange(event.target.value as DeliveryMode)}
        className="w-48 rounded-md border border-gray-300 px-3 py-2 text-sm"
      >
        <option value="" disabled>
          Sélectionner un mode
        </option>
        {modeOptions.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <p className="text-sm text-gray-500">
        {deliveryState.mode === "retrait"
          ? "Prix de livraison : 0.00 TND (retrait)"
          : isFreeShipping
            ? `Livraison gratuite dès ${freeShippingThreshold?.toFixed(2)} TND`
            : `Prix de livraison : ${formattedShippingAmount} TND`}
      </p>
      {freeShippingThreshold !== null && !isFreeShipping && (
        <p className="text-xs text-gray-400">
          Livraison gratuite dès {freeShippingThreshold.toFixed(2)} TND
        </p>
      )}

      {showDeliveryInputs && (
        <div className="space-y-3 rounded-lg border border-primary/20 bg-primary/1 p-3">
          <div className="space-y-1">
            <label className="block text-sm font-medium">Adresse</label>
            <input
              type="text"
              value={deliveryState.address}
              onChange={(event) =>
                onUpdateDelivery({ address: event.target.value })
              }
              placeholder="Saisissez votre adresse"
               className="
  w-full
  rounded-md
  border border-gray-300
  bg-white
  px-3 py-2
  text-sm text-gray-700
  placeholder:text-gray-400
  focus:border-primary
  focus:ring-0 focus:ring-primary
  focus:outline-none
"
            />
          </div>
          <div className="space-y-1">
            <label className="block text-sm font-medium">Téléphone</label>
            <input
              type="tel"
              value={deliveryState.phone}
              onChange={(event) =>
                onUpdateDelivery({ phone: event.target.value })
              }
              placeholder="Saisissez votre numéro"
              className="
  w-full
  rounded-md
  border border-gray-300
  bg-white
  px-3 py-2
  text-sm text-gray-700
  placeholder:text-gray-400
  focus:border-primary
  focus:ring-0 focus:ring-primary
  focus:outline-none
"
            />
          </div>
          {showProfileToggle && (
            <label className="flex items-center gap-2 text-sm text-gray-600">
              <input
                type="checkbox"
                checked={useProfileContact}
                onChange={(event) => handleProfileToggle(event.target.checked)}
              />
              <span>Utiliser l'adresse et le téléphone du profil</span>
            </label>
          )}
        </div>
      )}

      {selected && deliveryError && (
        <p className="text-sm text-red-600">{deliveryError}</p>
      )}
    </div>
  );
};

export default memo(DeliverySection);
