import React from "react";
import { sanitizeText } from "@/src/utils/sanitize";

type OfferListingSummaryProps = {
  title: string;
};

const OfferListingSummary: React.FC<OfferListingSummaryProps> = ({ title }) => {
  const sanitizedTitle = sanitizeText(title);

  return (
    <div className="space-y-1">
      <p className="text-sm text-gray-600">Article</p>
      <p className="font-semibold text-gray-900">
        {sanitizedTitle || "Annonce"}
      </p>
    </div>
  );
};

export default OfferListingSummary;
