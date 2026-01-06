import React from "react";

type DeliveryMode = "retrait" | "livraison";
type DeliveryModeSelection = DeliveryMode | "";

type DeliverySectionProps = {
  availableModes: DeliveryMode[];
  deliveryMode: DeliveryModeSelection;
  onDeliveryModeChange: (value: DeliveryModeSelection) => void;
  deliveryAddress: string;
  onDeliveryAddressChange: (value: string) => void;
  deliveryPhone: string;
  onDeliveryPhoneChange: (value: string) => void;
  hasProfileContact: boolean;
  useProfileContact: boolean;
  onToggleProfileContact: (checked: boolean) => void;
  showDeliveryDetails: boolean;
  deliveryModeMessage?: string;
};

const DeliverySection: React.FC<DeliverySectionProps> = ({
  availableModes,
  deliveryMode,
  onDeliveryModeChange,
  deliveryAddress,
  onDeliveryAddressChange,
  deliveryPhone,
  onDeliveryPhoneChange,
  hasProfileContact,
  useProfileContact,
  onToggleProfileContact,
  showDeliveryDetails,
  deliveryModeMessage,
}) => {
  const hasDeliveryModes = availableModes.length > 0;

  return (
    <div className="space-y-2">
      <p className="text-sm font-medium">Mode de livraison</p>
      {hasDeliveryModes ? (
        <div className="flex gap-4">
          {availableModes.includes("retrait") && (
            <label className="flex items-center gap-2">
              <input
                type="radio"
                name="deliveryMode"
                value="retrait"
                checked={deliveryMode === "retrait"}
                onChange={() => onDeliveryModeChange("retrait")}
              />
              <span>Retrait</span>
            </label>
          )}
          {availableModes.includes("livraison") && (
            <label className="flex items-center gap-2">
              <input
                type="radio"
                name="deliveryMode"
                value="livraison"
                checked={deliveryMode === "livraison"}
                onChange={() => onDeliveryModeChange("livraison")}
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

      {deliveryModeMessage && (
        <p className="text-sm text-red-600">{deliveryModeMessage}</p>
      )}

      {showDeliveryDetails && (
        <div className="space-y-4 border rounded-xl p-4 bg-gray-50 border-gray-200">
          <div className="space-y-1">
            <label className="block text-sm font-medium">Adresse</label>
            <input
              type="text"
              value={deliveryAddress}
              onChange={(e) => onDeliveryAddressChange(e.target.value)}
              placeholder="Saisissez votre adresse"
              className="w-full rounded-lg border border-gray-300 px-3 py-2"
            />
          </div>
          <div className="space-y-1">
            <label className="block text-sm font-medium">Téléphone</label>
            <input
              type="tel"
              value={deliveryPhone}
              onChange={(e) => onDeliveryPhoneChange(e.target.value)}
              placeholder="Saisissez votre numéro"
              className="w-full rounded-lg border border-gray-300 px-3 py-2"
            />
          </div>

          {hasProfileContact && (
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={useProfileContact}
                onChange={(e) => onToggleProfileContact(e.target.checked)}
              />
              <span>Utiliser l'adresse et le téléphone par défaut du profil</span>
            </label>
          )}
        </div>
      )}
    </div>
  );
};

export type { DeliveryMode, DeliverySectionProps };
export default DeliverySection;
