import React from "react";

type OfferPricingSummaryProps = {
  defaultTotal: number;
  minimumTotal: number;
};

const OfferPricingSummary: React.FC<OfferPricingSummaryProps> = ({
  defaultTotal,
  minimumTotal,
}) => (
  <div className="rounded-xl border border-gray-200 bg-gray-50 p-4 space-y-2">
    <div className="flex justify-between text-sm">
      <span>Total par défaut</span>
      <span className="font-semibold">{defaultTotal.toFixed(2)} TND</span>
    </div>
    <div className="flex justify-between text-sm text-gray-700">
      <span>Prix minimum autorisé (70%)</span>
      <span className="font-semibold text-orange-700">
        {minimumTotal.toFixed(2)} TND
      </span>
    </div>
  </div>
);

export default OfferPricingSummary;
