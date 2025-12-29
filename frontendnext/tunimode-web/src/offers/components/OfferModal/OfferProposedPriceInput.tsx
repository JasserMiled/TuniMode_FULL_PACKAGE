import React from "react";

type OfferProposedPriceInputProps = {
  proposedTotal: number;
  onProposedTotalChange: (value: number) => void;
  errorMessage?: string | null;
};

const OfferProposedPriceInput: React.FC<OfferProposedPriceInputProps> = ({
  proposedTotal,
  onProposedTotalChange,
  errorMessage,
}) => (
  <div className="space-y-2">
    <label className="block text-sm font-medium">
      Prix total proposé (pour la commande)
    </label>
    <input
      type="number"
      min={0}
      step="0.01"
      value={proposedTotal}
      onChange={(e) => onProposedTotalChange(Number(e.target.value) || 0)}
      className="w-full rounded-lg border border-gray-300 px-3 py-2"
    />
    <p className="text-xs text-gray-600">
      Le prix proposé doit être supérieur ou égal à 70% du prix total par défaut.
    </p>
    {errorMessage && <p className="text-sm text-red-600">{errorMessage}</p>}
  </div>
);

export default OfferProposedPriceInput;
