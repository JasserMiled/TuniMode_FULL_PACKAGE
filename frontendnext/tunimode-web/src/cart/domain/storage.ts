import { CartItem } from "@/src/models/CartItem";
import { readJson, removeStoredItem, writeJson } from "@/src/utils/storage";

export const CART_STORAGE_KEY = "tunimode_cart_v1";

type LocalCartItem = { variantId: number; quantity: number };

export const readLocalCart = (): LocalCartItem[] => {
  const data =
    readJson<LocalCartItem[]>(CART_STORAGE_KEY, "local") ?? [];
  if (!Array.isArray(data)) return [];
  return data.filter(
    (item) => Number.isInteger(item.variantId) && item.variantId > 0
  );
};

export const writeLocalCart = (items: CartItem[]) => {
  const payload = items.map((item) => ({
    variantId: item.variantId,
    quantity: item.quantity,
  }));
  writeJson(CART_STORAGE_KEY, "local", payload);
};

export const clearLocalCart = () => {
  removeStoredItem(CART_STORAGE_KEY, "local");
};

export type { LocalCartItem };
