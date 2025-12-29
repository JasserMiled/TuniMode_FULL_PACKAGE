import React from "react";

type OfferQuantitySectionProps = {
  quantity: number;
  unitPrice: number;
  onQuantityChange: (value: number) => void;
};

const OfferQuantitySection: React.FC<OfferQuantitySectionProps> = ({
  quantity,
  unitPrice,
  onQuantityChange,
}) => (
  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
    <div className="space-y-2">
      <label className="block text-sm font-medium">Quantité</label>
      <input
        type="number"
        min={1}
        value={quantity}
        onChange={(e) =>
          onQuantityChange(Math.max(1, Number(e.target.value) || 1))
        }
        className="w-full rounded-lg border border-gray-300 px-3 py-2"
      />
    </div>

    <div className="space-y-1">
      <p className="text-sm text-gray-600">Prix unitaire</p>
      <p className="font-semibold text-gray-900">{unitPrice.toFixed(2)} TND</p>
    </div>
  </div>
);

export default OfferQuantitySection;
