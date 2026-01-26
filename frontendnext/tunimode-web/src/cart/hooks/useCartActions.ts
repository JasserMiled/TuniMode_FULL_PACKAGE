import { useCallback, useRef, useState } from "react";
import type { Dispatch, SetStateAction } from "react";
import { CartItem } from "@/src/models/CartItem";
import { cartClient } from "@/src/services/cartClient";
import {
  normalizeAddQuantity,
  normalizeUpdateQuantity,
} from "@/src/cart/domain/quantity";
import {
  applyOptimisticAdd,
  applyOptimisticQuantityUpdate,
} from "@/src/cart/domain/optimistic";
import { readLocalCart, writeLocalCart } from "@/src/cart/domain/storage";
import { retrySyncWithBackoff, syncWithBackend } from "@/src/cart/sync/cartSync";

type UseCartActionsParams = {
  isClient: boolean;
  setItems: Dispatch<SetStateAction<CartItem[]>>;
};

export const useCartActions = ({ isClient, setItems }: UseCartActionsParams) => {
  const [loading, setLoading] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const retryTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const syncLocalWithBackend = useCallback(
    async (localItems: Array<{ variantId: number; quantity: number }>) => {
      await syncWithBackend(localItems, { isClient, setItems, setSyncing });
    },
    [isClient, setItems]
  );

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
  }, [isClient, setItems]);

  const addItem = useCallback(
    async (payload: { variantId: number; quantity?: number }) => {
      if (!isClient) return;
      const quantity = normalizeAddQuantity(payload.quantity);
      const now = new Date().toISOString();

      setItems((prev) =>
        applyOptimisticAdd(prev, payload.variantId, quantity, now)
      );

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
          retrySyncWithBackoff({
            retryTimeoutRef,
            onRetry: () => syncLocalWithBackend(readLocalCart()),
          });
        }
        throw error;
      } finally {
        setLoading(false);
      }
    },
    [isClient, setItems, syncLocalWithBackend]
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
    [isClient, setItems]
  );

  const updateItemQuantity = useCallback(
    async (variantId: number, quantity: number) => {
      if (!isClient) return;

      const safeQuantity = normalizeUpdateQuantity(quantity);
      const now = new Date().toISOString();

      setItems((prev) =>
        applyOptimisticQuantityUpdate(prev, variantId, safeQuantity, now)
      );

      await cartClient.syncCart([{ variantId, quantity: safeQuantity }]);
    },
    [isClient, setItems]
  );

  const checkoutClassic = useCallback(
    async (payload: {
      variantIds: number[];
      deliveryModes?: Record<number, "retrait" | "livraison" | "">;
      deliveryAddresses?: Record<number, string>;
      deliveryPhones?: Record<number, string>;
    }) => {
      if (!isClient || payload.variantIds.length === 0) return;
      setLoading(true);
      try {
        await cartClient.checkoutClassic(payload);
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
        await refresh();
      } finally {
        setLoading(false);
      }
    },
    [isClient, refresh]
  );

  return {
    loading,
    syncing,
    setSyncing,
    addItem,
    updateItemQuantity,
    removeItem,
    checkoutClassic,
    checkoutOffer,
    refresh,
    syncLocalWithBackend,
  };
};
