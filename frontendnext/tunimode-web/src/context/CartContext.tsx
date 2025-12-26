"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { CartItem } from "@/src/models/CartItem";
import { cartClient } from "@/src/services/cartClient";
import { useAuth } from "@/src/context/AuthContext";

type CartContextValue = {
  items: CartItem[];
  loading: boolean;
  syncing: boolean;
  addItem: (productId: number, quantity?: number) => Promise<void>;
  removeItem: (productId: number) => Promise<void>;
  checkoutClassic: (productIds: number[]) => Promise<void>;
  checkoutOffer: (productId: number, offeredPrice: number) => Promise<void>;
  refresh: () => Promise<void>;
};

const CartContext = createContext<CartContextValue | undefined>(undefined);

const CART_STORAGE_KEY = "tunimode_cart_v1";

const readLocalCart = (): Array<{ productId: number; quantity: number }> => {
  if (typeof window === "undefined") return [];
  const raw = window.localStorage.getItem(CART_STORAGE_KEY);
  if (!raw) return [];
  try {
    const data = JSON.parse(raw) as Array<{
      productId: number;
      quantity: number;
    }>;
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
};

const writeLocalCart = (items: CartItem[]) => {
  if (typeof window === "undefined") return;
  const payload = items.map((item) => ({
    productId: item.productId,
    quantity: item.quantity,
  }));
  window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(payload));
};

const clearLocalCart = () => {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(CART_STORAGE_KEY);
};

export const CartProvider = ({ children }: { children: React.ReactNode }) => {
  const { user } = useAuth();
  const [items, setItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const hasBootstrapped = useRef(false);

  const isClient = user?.role?.toLowerCase() === "client";

  const syncWithBackend = useCallback(
    async (localItems: Array<{ productId: number; quantity: number }>) => {
      if (!isClient) return;
      setSyncing(true);
      try {
        const merged = await cartClient.syncCart(localItems);
        setItems(merged);
        writeLocalCart(merged);
      } finally {
        setSyncing(false);
      }
    },
    [isClient]
  );

  useEffect(() => {
    if (!isClient) {
      setItems([]);
      clearLocalCart();
      hasBootstrapped.current = false;
      return;
    }

    if (hasBootstrapped.current) return;
    hasBootstrapped.current = true;

    const localItems = readLocalCart();
    if (localItems.length === 0) {
      setSyncing(true);
      cartClient
        .fetchCart()
        .then((remote) => {
          setItems(remote);
          writeLocalCart(remote);
        })
        .catch((err) => {
          console.warn("Cart bootstrap failed", err);
        })
        .finally(() => setSyncing(false));
    } else {
      void syncWithBackend(localItems);
    }
  }, [isClient, syncWithBackend]);

  useEffect(() => {
    if (isClient) {
      writeLocalCart(items);
    }
  }, [items, isClient]);

  const refresh = useCallback(async () => {
    if (!isClient) return;
    setSyncing(true);
    try {
      const remote = await cartClient.fetchCart();
      setItems(remote);
      writeLocalCart(remote);
    } finally {
      setSyncing(false);
    }
  }, [isClient]);

  const addItem = useCallback(
    async (productId: number, quantity = 1) => {
      if (!isClient) return;
      setLoading(true);
      try {
        const updated = await cartClient.addToCart({ productId, quantity });
        setItems(updated);
      } finally {
        setLoading(false);
      }
    },
    [isClient]
  );

  const removeItem = useCallback(
    async (productId: number) => {
      if (!isClient) return;
      setLoading(true);
      try {
        const updated = await cartClient.removeFromCart(productId);
        setItems(updated);
      } finally {
        setLoading(false);
      }
    },
    [isClient]
  );

  const checkoutClassic = useCallback(
    async (productIds: number[]) => {
      if (!isClient || productIds.length === 0) return;
      setLoading(true);
      try {
        const result = await cartClient.checkoutClassic(productIds);
        setItems(result.items ?? []);
      } finally {
        setLoading(false);
      }
    },
    [isClient]
  );

  const checkoutOffer = useCallback(
    async (productId: number, offeredPrice: number) => {
      if (!isClient) return;
      setLoading(true);
      try {
        const result = await cartClient.checkoutOffer({
          productId,
          offeredPrice,
        });
        setItems(result.items ?? []);
      } finally {
        setLoading(false);
      }
    },
    [isClient]
  );

  const value = useMemo(
    () => ({
      items,
      loading,
      syncing,
      addItem,
      removeItem,
      checkoutClassic,
      checkoutOffer,
      refresh,
    }),
    [items, loading, syncing, addItem, removeItem, checkoutClassic, checkoutOffer, refresh]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};

export const useCart = () => {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
};
