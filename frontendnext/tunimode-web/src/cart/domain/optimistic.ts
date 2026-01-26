import { CartItem } from "@/src/models/CartItem";

export const applyOptimisticAdd = (
  items: CartItem[],
  variantId: number,
  quantity: number,
  now: string
) => {
  const existing = items.find((item) => item.variantId === variantId);
  if (!existing) {
    // ✅ Variante inconnue localement : on laisse le backend hydrater.
    return items;
  }

  return items.map((item) =>
    item.variantId === variantId
      ? {
          ...item,
          quantity: item.quantity + quantity,
          updatedAt: now,
        }
      : item
  );
};

export const applyOptimisticQuantityUpdate = (
  items: CartItem[],
  variantId: number,
  quantity: number,
  now: string
) => {
  return items.map((item) =>
    item.variantId === variantId
      ? { ...item, quantity, updatedAt: now }
      : item
  );
};
