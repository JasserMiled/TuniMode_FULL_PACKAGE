"use client";

import { memo } from "react";

type TransactionMetaProps = {
  orderDateLabel?: string;
  modeLabel: string;
  quantityLabel: string;
};

const TransactionMeta = memo(function TransactionMeta({
  orderDateLabel,
  modeLabel,
  quantityLabel,
}: TransactionMetaProps) {
  return (
    <div className="flex flex-col gap-[2px] text-sm text-gray-600 leading-tight">
      {orderDateLabel && <span>{orderDateLabel}</span>}
      <span>{modeLabel}</span>
      <span>{quantityLabel}</span>
    </div>
  );
});

export default TransactionMeta;
