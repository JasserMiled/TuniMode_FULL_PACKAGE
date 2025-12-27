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
  addItem: (payload: {
    variantId: number;
    quantity?: number;
  }) => Promise<void>;
  updateItemQuantity: (variantId: number, quantity: number) => Promise<void>;
  removeItem: (variantId: number) => Promise<void>;
  checkoutClassic: (variantIds: number[]) => Promise<void>;
  checkoutOffer: (variantId: number, offeredPrice: number) => Promise<void>;
  refresh: () => Promise<void>;
};

const CartContext = createContext<CartContextValue | undefined>(undefined);

const CART_STORAGE_KEY = "tunimode_cart_v1";

const readLocalCart = (): Array<{ variantId: number; quantity: number }> => {
  if (typeof window === "undefined") return [];
  const raw = window.localStorage.getItem(CART_STORAGE_KEY);
  if (!raw) return [];
  try {
    const data = JSON.parse(raw) as Array<{
      variantId: number;
      quantity: number;
    }>;
    if (!Array.isArray(data)) return [];
    return data.filter(
      (item) => Number.isInteger(item.variantId) && item.variantId > 0
    );
  } catch {
    return [];
  }
};

const writeLocalCart = (items: CartItem[]) => {
  if (typeof window === "undefined") return;
  const payload = items.map((item) => ({
    variantId: item.variantId,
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
  const retryTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const isClient = user?.role?.toLowerCase() === "client";

  const syncWithBackend = useCallback(
    async (localItems: Array<{ variantId: number; quantity: number }>) => {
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
    async (payload: {
      variantId: number;
      quantity?: number;
    }) => {
      if (!isClient) return;
      const quantity = payload.quantity ?? 1;
      const now = new Date().toISOString();

      setItems((prev) => {
        const existing = prev.find(
          (item) => item.variantId === payload.variantId
        );
        if (!existing) {
          // ✅ Variante inconnue localement : on laisse le backend hydrater.
          return prev;
        }

        return prev.map((item) =>
          item.variantId === payload.variantId
            ? {
                ...item,
                quantity: item.quantity + quantity,
                updatedAt: now,
              }
            : item
        );
      });

      setLoading(true);
      try {
        const updated = await cartClient.addToCart({
          variantId: payload.variantId,
          quantity,
        });
        setItems(updated);
      } catch (error) {
        const status = (error as { status?: number })?.status;
        if (status !== 401 && status !== 403) {
          if (!retryTimeoutRef.current) {
            retryTimeoutRef.current = setTimeout(() => {
              retryTimeoutRef.current = null;
              void syncWithBackend(readLocalCart());
            }, 5000);
          }
        }
        throw error;
      } finally {
        setLoading(false);
      }
    },
    [isClient, syncWithBackend]
  );

  const removeItem = useCallback(
    async (variantId: number) => {
      if (!isClient) return;
      setLoading(true);
      try {
        const updated = await cartClient.removeFromCart(variantId);
        setItems(updated);
      } finally {
        setLoading(false);
      }
    },
    [isClient]
  );

  const updateItemQuantity = useCallback(
    async (variantId: number, quantity: number) => {
      if (!isClient) return;
      const safeQuantity = Math.max(1, Math.floor(quantity));
      const now = new Date().toISOString();
      let nextItemsSnapshot: CartItem[] = [];

      setItems((prev) => {
        nextItemsSnapshot = prev.map((item) =>
          item.variantId === variantId
            ? {
                ...item,
                quantity: safeQuantity,
                updatedAt: now,
              }
            : item
        );
        return nextItemsSnapshot;
      });

      setLoading(true);
      try {
        const updated = await cartClient.syncCart(
          nextItemsSnapshot.map((item) => ({
            variantId: item.variantId,
            quantity: item.quantity,
          }))
        );
        setItems(updated);
      } catch (error) {
        const status = (error as { status?: number })?.status;
        if (status !== 401 && status !== 403) {
          if (!retryTimeoutRef.current) {
            retryTimeoutRef.current = setTimeout(() => {
              retryTimeoutRef.current = null;
              void syncWithBackend(readLocalCart());
            }, 5000);
          }
        }
        throw error;
      } finally {
        setLoading(false);
      }
    },
    [isClient, syncWithBackend]
  );

  const checkoutClassic = useCallback(
    async (variantIds: number[]) => {
      if (!isClient || variantIds.length === 0) return;
      setLoading(true);
      try {
        await cartClient.checkoutClassic(variantIds);

        // ✅ On resynchronise le panier depuis le backend
        await refresh();
      } finally {
        setLoading(false);
      }
    },
    [isClient, refresh]
  );
  const checkoutOffer = useCallback(
    async (variantId: number, offeredPrice: number) => {
      if (!isClient) return;
      setLoading(true);
      try {
        await cartClient.checkoutOffer({
          variantId,
          offeredPrice,
        });

        // ✅ Resynchronisation du panier
        await refresh();
      } finally {
        setLoading(false);
      }
    },
    [isClient, refresh]
  );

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
