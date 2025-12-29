"use client";

import { memo } from "react";

type Props = {
  title: string;
  status: string;
  statusLabel: (status: string) => string;
  statusColor: (status: string) => string;
  isOfferOrder: boolean;
};

const OrderHeader = memo(function OrderHeader({
  title,
  status,
  statusLabel,
  statusColor,
  isOfferOrder,
}: Props) {
  return (
    <div className="flex items-center gap-2 flex-wrap">
      <p className="font-semibold">{title}</p>
      <span
        className={`px-3 py-1 rounded-full text-xs font-semibold ${statusColor(
          status
        )}`}
      >
        {statusLabel(status)}
      </span>
      {isOfferOrder && (
        <span className="px-3 py-1 rounded-full text-xs font-semibold bg-amber-100 text-amber-700">
          Offre
        </span>
      )}
    </div>
  );
});

export default OrderHeader;
