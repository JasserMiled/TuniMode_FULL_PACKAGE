"use client";

import { memo } from "react";
import { formatOrderDate } from "@/src/utils/formatters";
import TransactionMeta from "@/src/components/transactions/TransactionMeta";
import ColorBadge from "@/src/components/colors/ColorBadge";
import type { Color } from "@/src/models/Color";

type OfferMetaProps = {
  createdAt?: string | null;
  receptionMode?: "livraison" | "retrait" | null;
  quantity: number;
  color?: Color | null;
};

function OfferMeta({ createdAt, receptionMode, quantity, color }: OfferMetaProps) {
  const orderDateLabel = `Date de l'offre : ${formatOrderDate(createdAt)}`;
  const quantityLabel = `Quantité : ${quantity}`;
  const modeLabel =
    receptionMode === "livraison"
      ? "Livraison"
      : receptionMode === "retrait"
        ? "Retrait"
        : "Mode : —";

  return (
    <div className="space-y-1">
      <TransactionMeta
        orderDateLabel={orderDateLabel}
        modeLabel={modeLabel}
        quantityLabel={quantityLabel}
      />
      {color && <ColorBadge color={color} size="sm" />}
    </div>
  );
}

export default memo(OfferMeta);
