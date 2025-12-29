"use client";

import { memo } from "react";
import TransactionHeader from "@/src/components/transactions/TransactionHeader";

type OfferHeaderProps = {
  title: string;
  statusLabel: string;
  statusColorClass: string;
};

function OfferHeader({ title, statusLabel, statusColorClass }: OfferHeaderProps) {
  return (
    <TransactionHeader
      title={title}
      statusLabel={statusLabel}
      statusColorClass={statusColorClass}
      showOfferTag
    />
  );
}

export default memo(OfferHeader);
