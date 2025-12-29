"use client";

import { memo } from "react";
import { formatOrderDate } from "@/src/utils/formatters";

type OfferMetaProps = {
  createdAt?: string | null;
  receptionMode?: "livraison" | "retrait" | null;
  quantity: number;
};

function OfferMeta({ createdAt, receptionMode, quantity }: OfferMetaProps) {
  return (
    <>
      <p className="text-sm text-gray-600 mt-1">
        Date de commande : {formatOrderDate(createdAt)}
      </p>
      <p className="text-sm text-gray-600 mt-1">
        Mode : {receptionMode === "livraison" ? "Livraison" : "Retrait"}
      </p>
      <p className="text-sm text-gray-600">Quantité : {quantity}</p>
    </>
  );
}

export default memo(OfferMeta);
