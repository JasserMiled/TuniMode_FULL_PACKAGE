"use client";

type BudgetSectionProps = {
  minPrice: string;
  maxPrice: string;
  onMinPriceChange: (value: string) => void;
  onMaxPriceChange: (value: string) => void;
};

export default function BudgetSection({
  minPrice,
  maxPrice,
  onMinPriceChange,
  onMaxPriceChange,
}: BudgetSectionProps) {
  return (
    <section>
      <p className="text-sm font-semibold mb-1">Budget</p>

      <div className="grid grid-cols-2 gap-3">
        <input
          className="w-full border border-neutral-300 rounded-md px-3 py-2 text-sm bg-white"
          placeholder="Min"
          value={minPrice}
          onChange={(event) => onMinPriceChange(event.target.value)}
          inputMode="decimal"
        />

        <input
          className="w-full border border-neutral-300 rounded-md px-3 py-2 text-sm bg-white"
          placeholder="Max"
          value={maxPrice}
          onChange={(event) => onMaxPriceChange(event.target.value)}
          inputMode="decimal"
        />
      </div>
    </section>
  );
}
