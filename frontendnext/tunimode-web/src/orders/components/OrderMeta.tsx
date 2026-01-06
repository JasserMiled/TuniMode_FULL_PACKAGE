"use client";

import { memo } from "react";
import type { Order } from "@/src/models/Order";
import TransactionMeta from "@/src/components/transactions/TransactionMeta";
import ColorBadge from "@/src/components/colors/ColorBadge";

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
  const shouldShowDeliveryDetails =
    order.receptionMode === "livraison" &&
    (order.shippingAddress || order.phone);

  return (
    <div className="space-y-1">
      <TransactionMeta
        orderDateLabel={orderDateLabel}
        modeLabel={modeLabel}
        quantityLabel={quantityLabel}
      />
      {(order.color || order.size) && (
        <div className="flex flex-wrap items-center gap-2 text-sm text-gray-600">
          {order.color && <ColorBadge color={order.color} size="sm" />}
          {order.size && <span>Taille : {order.size}</span>}
        </div>
      )}
      {shouldShowDeliveryDetails && (
        <div className="space-y-1 text-sm text-gray-600">
          {order.shippingAddress && (
            <div>Adresse de livraison : {order.shippingAddress}</div>
          )}
          {order.phone && <div>Téléphone : {order.phone}</div>}
        </div>
      )}
    </div>
  );
});

export default OrderMeta;
