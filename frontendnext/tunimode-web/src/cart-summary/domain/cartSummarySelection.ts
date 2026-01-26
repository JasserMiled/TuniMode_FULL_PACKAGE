import type { CartItem } from "@/src/models/CartItem";
import type { CartSummaryInput } from "@/src/cart-summary/domain/types";

export const getSelectedItems = (
  items: CartItem[],
  summary: CartSummaryInput
): CartItem[] => {
  if (!summary) return [];
  return items.filter((item) =>
    summary.selectedVariantIds.includes(item.variantId)
  );
};
