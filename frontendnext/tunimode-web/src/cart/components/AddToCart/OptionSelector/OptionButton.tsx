"use client";

type OptionButtonProps = {
  label: string;
  selected: boolean;
  onClick: () => void;
};

export const OptionButton = ({
  label,
  selected,
  onClick,
}: OptionButtonProps) => (
  <button
    type="button"
    onClick={onClick}
    className={`rounded-lg border px-4 py-2 text-sm font-medium transition ${
      selected
        ? "border-blue-500 bg-blue-50 text-blue-700"
        : "border-gray-300 bg-white text-gray-700 hover:border-gray-400"
    }`}
  >
    {label}
  </button>
);
