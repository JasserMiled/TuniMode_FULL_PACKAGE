import type { CartItem } from "@/src/models/CartItem";

export const groupItemsBySeller = (
  items: CartItem[]
): Map<number, CartItem[]> => {
  const map = new Map<number, CartItem[]>();
  items.forEach((item) => {
    if (!map.has(item.sellerId)) {
      map.set(item.sellerId, []);
    }
    map.get(item.sellerId)!.push(item);
  });
  return map;
};
