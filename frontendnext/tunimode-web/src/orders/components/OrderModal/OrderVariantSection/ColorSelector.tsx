import type { SanitizedOption } from "@/src/domain/colorOptions";
import ColorSelector from "@/src/components/colors/ColorSelector";

type ColorSelectorProps = {
  options: SanitizedOption[];
  selectedColor: string | null;
  onSelect: (value: string | null) => void;
};

const OrderColorSelector = ({
  options,
  selectedColor,
  onSelect,
}: ColorSelectorProps) => (
  <ColorSelector
    label="Couleur"
    name="order-color"
    options={options}
    selected={selectedColor}
    onSelect={onSelect}
  />
);

export default OrderColorSelector;
