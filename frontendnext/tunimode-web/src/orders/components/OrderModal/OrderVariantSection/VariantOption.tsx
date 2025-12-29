import React from "react";

type VariantOptionProps = {
  name: string;
  value: string;
  label: string;
  checked: boolean;
  onSelect: (value: string) => void;
};

const VariantOption: React.FC<VariantOptionProps> = ({
  name,
  value,
  label,
  checked,
  onSelect,
}) => (
  <label
    className={`px-4 py-2 rounded-lg border cursor-pointer transition ${
      checked
        ? "bg-blue-50 border-blue-500 text-blue-700"
        : "bg-white border-gray-300"
    }`}
  >
    <input
      type="radio"
      name={name}
      value={value}
      checked={checked}
      onChange={() => onSelect(value)}
      className="hidden"
    />
    {label}
  </label>
);

export default VariantOption;
