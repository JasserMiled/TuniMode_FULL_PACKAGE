import React from "react";
import { SanitizedOption } from "@/src/orders/components/OrderModal/domain/orderRules";
import VariantOption from "@/src/orders/components/OrderModal/OrderVariantSection/VariantOption";

type SizeSelectorProps = {
  options: SanitizedOption[];
  selectedSize: string | null;
  onSelect: (value: string) => void;
};

const SizeSelector: React.FC<SizeSelectorProps> = ({
  options,
  selectedSize,
  onSelect,
}) => (
  <div className="space-y-2">
    <p className="text-sm font-medium">Taille</p>
    <div className="flex flex-wrap gap-2">
      {options.map((size) => (
        <VariantOption
          key={size.raw}
          name="size"
          value={size.raw}
          label={size.label}
          checked={selectedSize === size.raw}
          onSelect={onSelect}
        />
      ))}
    </div>
  </div>
);

export default SizeSelector;
