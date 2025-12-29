"use client";

import { memo } from "react";
import TransactionHeader from "@/src/components/transactions/TransactionHeader";

type Props = {
  title: string;
  statusLabel: string;
  statusColorClass: string;
  isOfferOrder: boolean;
};

const OrderHeader = memo(function OrderHeader({
  title,
  statusLabel,
  statusColorClass,
  isOfferOrder,
}: Props) {
  return (
    <TransactionHeader
      title={title}
      statusLabel={statusLabel}
      statusColorClass={statusColorClass}
      showOfferTag={isOfferOrder}
    />
  );
});

export default OrderHeader;
