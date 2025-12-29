import React from "react";

type OrderQuantitySectionProps = {
  quantity: number;
  onQuantityChange: (value: number) => void;
};

const OrderQuantitySection: React.FC<OrderQuantitySectionProps> = ({
  quantity,
  onQuantityChange,
}) => (
  <div className="space-y-2">
    <label className="block text-sm font-medium">Quantité</label>
    <input
      type="number"
      min={1}
      value={quantity}
      onChange={(e) => onQuantityChange(Number(e.target.value))}
      className="w-full rounded-lg border border-gray-300 px-3 py-2"
    />
  </div>
);

export default OrderQuantitySection;
