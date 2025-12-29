"use client";

import { memo } from "react";
import { formatOrderDate } from "@/src/utils/formatters";
import TransactionMeta from "@/src/components/transactions/TransactionMeta";

type OfferMetaProps = {
  createdAt?: string | null;
  receptionMode?: "livraison" | "retrait" | null;
  quantity: number;
};

function OfferMeta({ createdAt, receptionMode, quantity }: OfferMetaProps) {
  const orderDateLabel = `Date de commande : ${formatOrderDate(createdAt)}`;
  const modeLabel = `Mode : ${receptionMode === "livraison" ? "Livraison" : "Retrait"}`;
  const quantityLabel = `Quantité : ${quantity}`;

  return (
    <TransactionMeta
      orderDateLabel={orderDateLabel}
      modeLabel={modeLabel}
      quantityLabel={quantityLabel}
    />
  );
}

export default memo(OfferMeta);
