"use client";

import { memo, useMemo } from "react";
import { CartItem } from "@/src/models/CartItem";

type CartHeaderProps = {
  items: CartItem[];
  syncing: boolean;
};

const CartHeader = ({ items, syncing }: CartHeaderProps) => {
  const total = useMemo(() => {
    return items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  }, [items]);

  return (
    <div className="flex flex-wrap items-center justify-between gap-4">
      <div>
        <h1 className="text-2xl font-semibold text-gray-900">Votre panier</h1>
        {syncing && (
          <p className="text-sm text-gray-500">Synchronisation en cours…</p>
        )}
      </div>
      <div className="text-right">
        <p className="text-sm text-gray-500">Total estimé</p>
        <p className="text-xl font-semibold text-gray-900">
          {total.toFixed(2)} TND
        </p>
      </div>
    </div>
  );
};

export default memo(CartHeader);
