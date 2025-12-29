"use client";

import { memo } from "react";
import type { Order } from "@/src/models/Order";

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
  return (
    <>
      {!isSellerView && (
        <p className="text-sm text-gray-600 mt-1">
          Date de commande : {formatOrderDate(order.createdAt)}
        </p>
      )}
      <p className="text-sm text-gray-600 mt-1">
        Mode : {order.receptionMode === "livraison" ? "Livraison" : "Retrait"}
      </p>
      <p className="text-sm text-gray-600">Quantité : {order.quantity}</p>
    </>
  );
});

export default OrderMeta;
