"use client";

import { memo, useEffect, useState } from "react";
import { DeliveryState } from "./hooks/useCartDelivery";

type Props = {
  deliveryState: DeliveryState;
  hasProfileContact: boolean;
  profileAddress?: string | null;
  profilePhone?: string | null;
  onUpdate: (partial: Partial<DeliveryState>) => void;
};

const DeliveryContactSection = ({
  deliveryState,
  hasProfileContact,
  profileAddress,
  profilePhone,
  onUpdate,
}: Props) => {
  const [useProfile, setUseProfile] = useState(false);

  /* 🔁 Synchronisation automatique si les valeurs viennent du profil */
  useEffect(() => {
    if (
      hasProfileContact &&
      deliveryState.address === (profileAddress ?? "") &&
      deliveryState.phone === (profilePhone ?? "")
    ) {
      setUseProfile(true);
    }
  }, [
    deliveryState.address,
    deliveryState.phone,
    profileAddress,
    profilePhone,
    hasProfileContact,
  ]);

  const handleProfileToggle = (checked: boolean) => {
    setUseProfile(checked);
    if (checked) {
      onUpdate({
        address: profileAddress ?? "",
        phone: profilePhone ?? "",
      });
    }
  };

  const handleAddressChange = (value: string) => {
    if (useProfile) setUseProfile(false);
    onUpdate({ address: value });
  };

  const handlePhoneChange = (value: string) => {
    if (useProfile) setUseProfile(false);
    onUpdate({ phone: value });
  };

  return (
    <div className="rounded-md border border-primary/20 bg-primary/5 p-4 space-y-3">
      <h3 className="font-medium text-gray-700">
        Adresse de livraison
      </h3>

      <input
        type="text"
        placeholder="Adresse"
        value={deliveryState.address}
        onChange={(e) => handleAddressChange(e.target.value)}
        className="w-full rounded-md border px-3 py-2 text-sm"
      />

      <input
        type="tel"
        placeholder="Téléphone"
        value={deliveryState.phone}
        onChange={(e) => handlePhoneChange(e.target.value)}
        className="w-full rounded-md border px-3 py-2 text-sm"
      />

      {hasProfileContact && (
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={useProfile}
            onChange={(e) => handleProfileToggle(e.target.checked)}
          />
          Utiliser l’adresse et le téléphone du profil
        </label>
      )}
    </div>
  );
};

export default memo(DeliveryContactSection);
