"use client";

import { memo } from "react";

type Props = {
  subtotal: number;
  shipping: number;
};

const SellerTotals = ({ subtotal, shipping }: Props) => {
  const total = subtotal + shipping;

  return (
    <div className="text-right space-y-1">
      <p className="text-sm text-gray-500">
        Sous-total : {subtotal.toFixed(2)} TND
      </p>
      <p className="text-sm text-gray-500">
        Livraison : {shipping.toFixed(2)} TND
      </p>
      <p className="font-semibold text-gray-900">
        Total vendeur : {total.toFixed(2)} TND
      </p>
    </div>
  );
};

export default memo(SellerTotals);
