"use client";

import { createContext, useContext, useMemo, useState } from "react";
import { CartItem } from "@/src/models/CartItem";
import { useAuth } from "@/src/context/AuthContext";
import { isClientUser } from "@/src/cart/domain/clientRole";
import { useCartActions } from "@/src/cart/hooks/useCartActions";
import { useCartBootstrap } from "@/src/cart/hooks/useCartBootstrap";
import { useCartPersistence } from "@/src/cart/hooks/useCartPersistence";

type CartContextValue = {
  items: CartItem[];
  loading: boolean;
  syncing: boolean;
  addItem: (payload: {
    variantId: number;
    quantity?: number;
  }) => Promise<void>;
  updateItemQuantity: (variantId: number, quantity: number) => Promise<void>;
  removeItem: (variantId: number) => Promise<void>;
  checkoutClassic: (payload: {
    variantIds: number[];
    deliveryModes?: Record<number, "retrait" | "livraison" | "">;
    deliveryAddresses?: Record<number, string>;
    deliveryPhones?: Record<number, string>;
    paymentModes?: Record<number, "main_propre" | "en_ligne">;
  }) => Promise<void>;
  checkoutOffer: (variantId: number, offeredPrice: number) => Promise<void>;
  refresh: () => Promise<void>;
};

const CartContext = createContext<CartContextValue | undefined>(undefined);

export const CartProvider = ({ children }: { children: React.ReactNode }) => {
  const { user } = useAuth();
  const [items, setItems] = useState<CartItem[]>([]);
  const isClient = isClientUser(user);

  const {
    loading,
    syncing,
    setSyncing,
    addItem,
    updateItemQuantity,
    removeItem,
    checkoutClassic,
    checkoutOffer,
    refresh,
  } = useCartActions({ isClient, setItems });

  useCartBootstrap({ isClient, setItems, setSyncing });
  useCartPersistence({ isClient, items });

  const value = useMemo(
    () => ({
      items,
      loading,
      syncing,
      addItem,
      updateItemQuantity,
      removeItem,
      checkoutClassic,
      checkoutOffer,
      refresh,
    }),
    [
      items,
      loading,
      syncing,
      addItem,
      updateItemQuantity,
      removeItem,
      checkoutClassic,
      checkoutOffer,
      refresh,
    ]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};

export const useCart = () => {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
};
