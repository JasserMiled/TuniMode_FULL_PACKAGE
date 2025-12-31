import type { SanitizedOption } from "@/src/domain/colorOptions";
import ColorSelector from "@/src/components/colors/ColorSelector";

type ColorSelectorProps = {
  options: SanitizedOption[];
  selectedColor: string | null;
  onSelect: (value: string | null) => void;
};

const OfferColorSelector = ({
  options,
  selectedColor,
  onSelect,
}: ColorSelectorProps) => (
  <ColorSelector
    label="Couleur"
    name="offer-color"
    options={options}
    selected={selectedColor}
    onSelect={onSelect}
  />
);

export default OfferColorSelector;
