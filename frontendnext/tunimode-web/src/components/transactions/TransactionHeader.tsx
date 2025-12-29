"use client";

import { memo } from "react";

type TransactionHeaderProps = {
  title: string;
  statusLabel: string;
  statusColorClass: string;
  showOfferTag?: boolean;
};

const TransactionHeader = memo(function TransactionHeader({
  title,
  statusLabel,
  statusColorClass,
  showOfferTag = false,
}: TransactionHeaderProps) {
  return (
    <div className="flex items-center gap-2 flex-wrap">
      <p className="font-semibold">{title}</p>
      <span
        className={`px-3 py-1 rounded-full text-xs font-semibold ${statusColorClass}`}
      >
        {statusLabel}
      </span>
      {showOfferTag && (
        <span className="px-3 py-1 rounded-full text-xs font-semibold bg-amber-100 text-amber-700">
          Offre
        </span>
      )}
    </div>
  );
});

export default TransactionHeader;
