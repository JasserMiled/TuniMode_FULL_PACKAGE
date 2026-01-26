import type { SellerSummary } from "@/src/cart-summary/domain/types";

export const hasDeliveryErrors = (
  sellers: SellerSummary[]
): boolean =>
  sellers.some(
    (seller) =>
      seller.mode === "livraison" &&
      (!seller.address || !seller.phone)
  );
