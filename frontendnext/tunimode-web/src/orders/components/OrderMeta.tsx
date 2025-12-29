"use client";

import { memo } from "react";
import type { Order } from "@/src/models/Order";
import TransactionMeta from "@/src/components/transactions/TransactionMeta";

type Props = {
  order: Order;
  isSellerView: boolean;
  formatOrderDate: (value?: string | null) => string;
};

const OrderMeta = memo(function OrderMeta({
  order,
  isSellerView,
  formatOrderDate,
}: Props) {
  const orderDateLabel = isSellerView
    ? undefined
    : `Date de commande : ${formatOrderDate(order.createdAt)}`;
  const modeLabel = `Mode : ${
    order.receptionMode === "livraison" ? "Livraison" : "Retrait"
  }`;
  const quantityLabel = `Quantité : ${order.quantity}`;

  return (
    <TransactionMeta
      orderDateLabel={orderDateLabel}
      modeLabel={modeLabel}
      quantityLabel={quantityLabel}
    />
  );
});

export default OrderMeta;
