"use client";

import React from "react";

type VariantOptionProps = {
  variant: "radio" | "button";
  name?: string;
  value: string;
  label: string;
  checked: boolean;
  onSelect: (value: string) => void;
};

const VariantOption: React.FC<VariantOptionProps> = ({
  variant,
  name,
  value,
  label,
  checked,
  onSelect,
}) => {
  if (variant === "button") {
    return (
      <button
        type="button"
        onClick={() => onSelect(value)}
        className={`rounded-lg border px-4 py-2 text-sm font-medium transition ${
          checked
            ? "border-blue-500 bg-blue-50 text-blue-700"
            : "border-gray-300 bg-white text-gray-700 hover:border-gray-400"
        }`}
      >
        {label}
      </button>
    );
  }

  return (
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
};

export default VariantOption;
