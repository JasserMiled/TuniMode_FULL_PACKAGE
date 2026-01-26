import { cartClient } from "@/src/services/cartClient";
import { CartItem } from "@/src/models/CartItem";
import {
  clearLocalCart,
  readLocalCart,
  writeLocalCart,
  type LocalCartItem,
} from "@/src/cart/domain/storage";

type SyncContext = {
  isClient: boolean;
  setItems: (items: CartItem[]) => void;
  setSyncing: (value: boolean) => void;
};

type BootstrapContext = SyncContext & {
  hasBootstrappedRef: { current: boolean };
};

export const syncWithBackend = async (
  localItems: LocalCartItem[],
  { isClient, setItems, setSyncing }: SyncContext
) => {
  if (!isClient) return;
  setSyncing(true);
  try {
    const merged = await cartClient.syncCart(localItems);
    setItems(merged);
    writeLocalCart(merged);
  } finally {
    setSyncing(false);
  }
};

export const bootstrapCart = async ({
  isClient,
  setItems,
  setSyncing,
  hasBootstrappedRef,
}: BootstrapContext) => {
  if (!isClient) {
    setItems([]);
    clearLocalCart();
    hasBootstrappedRef.current = false;
    return;
  }

  if (hasBootstrappedRef.current) return;
  hasBootstrappedRef.current = true;

  const localItems = readLocalCart();
  if (localItems.length === 0) {
    setSyncing(true);
    try {
      const remote = await cartClient.fetchCart();
      setItems(remote);
      writeLocalCart(remote);
    } catch (err) {
      console.warn("Cart bootstrap failed", err);
    } finally {
      setSyncing(false);
    }
  } else {
    await syncWithBackend(localItems, { isClient, setItems, setSyncing });
  }
};

export const retrySyncWithBackoff = ({
  retryTimeoutRef,
  onRetry,
  delayMs = 5000,
}: {
  retryTimeoutRef: { current: ReturnType<typeof setTimeout> | null };
  onRetry: () => void | Promise<void>;
  delayMs?: number;
}) => {
  if (retryTimeoutRef.current) return;
  retryTimeoutRef.current = setTimeout(() => {
    retryTimeoutRef.current = null;
    void onRetry();
  }, delayMs);
};
