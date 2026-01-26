import type {
  PaymentMode,
  SellerSummary,
} from "@/src/cart-summary/domain/types";

export const getAvailablePaymentModes = (
  seller: SellerSummary
): PaymentMode[] => {
  const available: PaymentMode[] = [];
  if (seller.paymentInPerson) {
    available.push("main_propre");
  }
  if (seller.paymentOnline) {
    available.push("en_ligne");
  }
  return available;
};

export const resolvePaymentModes = (
  sellers: SellerSummary[],
  paymentModes: Record<number, PaymentMode>
): Record<number, PaymentMode> => {
  const resolved: Record<number, PaymentMode> = {};

  sellers.forEach((seller) => {
    const available = getAvailablePaymentModes(seller);

    const selected = paymentModes[seller.sellerId];
    if (selected && available.includes(selected)) {
      resolved[seller.sellerId] = selected;
      return;
    }

    if (available[0]) {
      resolved[seller.sellerId] = available[0];
    }
  });

  return resolved;
};

export const hasPaymentErrors = (sellers: SellerSummary[]): boolean =>
  sellers.some(
    (seller) => !seller.paymentInPerson && !seller.paymentOnline
  );
