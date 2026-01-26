import type { CartItem } from "@/src/models/CartItem";
import type {
  CartSummaryInput,
  DeliveryMode,
  SellerTotals,
} from "@/src/cart-summary/domain/types";

const resolveSellerDelivery = (
  sellerItems: CartItem[],
  summary: CartSummaryInput
): {
  mode?: DeliveryMode;
  address?: string;
  phone?: string;
} => {
  if (!summary || sellerItems.length === 0) {
    return {};
  }

  const firstVariantId = sellerItems[0].variantId;
  return {
    mode: summary.deliveryModes[firstVariantId],
    address: summary.deliveryAddresses[firstVariantId],
    phone: summary.deliveryPhones[firstVariantId],
  };
};

export const buildSellerTotals = (
  itemsBySeller: Map<number, CartItem[]>,
  summary: CartSummaryInput
): SellerTotals => {
  if (!summary) {
    return {
      sellers: [],
      globalTotal: 0,
      globalShipping: 0,
    };
  }

  let globalTotal = 0;
  let globalShipping = 0;

  const sellers = Array.from(itemsBySeller.entries()).map(
    ([sellerId, sellerItems]) => {
      const subtotal = sellerItems.reduce(
        (sum, item) => sum + item.price * item.quantity,
        0
      );

      const { mode, address, phone } = resolveSellerDelivery(
        sellerItems,
        summary
      );

      const shipping =
        mode === "livraison"
          ? sellerItems[0].product.shippingPrice ?? 0
          : 0;

      globalTotal += subtotal + shipping;
      globalShipping += shipping;

      return {
        sellerId,
        sellerName:
          sellerItems[0].product.sellerName ??
          `Vendeur #${sellerId}`,
        items: sellerItems,
        paymentInPerson:
          sellerItems[0].product.sellerPaymentInPerson ?? true,
        paymentOnline:
          sellerItems[0].product.sellerPaymentOnline ?? false,
        mode,
        address,
        phone,
        subtotal,
        shipping,
        total: subtotal + shipping,
      };
    }
  );

  return { sellers, globalTotal, globalShipping };
};
