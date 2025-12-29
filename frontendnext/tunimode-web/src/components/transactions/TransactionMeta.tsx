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
    <>
      {orderDateLabel && (
        <p className="text-sm text-gray-600 mt-1">{orderDateLabel}</p>
      )}
      <p className="text-sm text-gray-600 mt-1">{modeLabel}</p>
      <p className="text-sm text-gray-600">{quantityLabel}</p>
    </>
  );
});

export default TransactionMeta;
