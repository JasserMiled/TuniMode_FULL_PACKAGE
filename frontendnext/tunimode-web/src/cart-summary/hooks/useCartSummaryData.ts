import { useMemo } from "react";
import type { CartItem } from "@/src/models/CartItem";
import type { CartSummaryData } from "@/src/utils/cartSummaryStorage";
import type { PaymentMode } from "@/src/cart-summary/domain/types";
import { getSelectedItems } from "@/src/cart-summary/domain/cartSummarySelection";
import { groupItemsBySeller } from "@/src/cart-summary/domain/cartSummaryGrouping";
import { buildSellerTotals } from "@/src/cart-summary/domain/cartSummaryTotals";
import {
  hasPaymentErrors,
  resolvePaymentModes,
} from "@/src/cart-summary/domain/cartSummaryPayments";
import { hasDeliveryErrors } from "@/src/cart-summary/domain/cartSummaryValidation";

type UseCartSummaryDataParams = {
  items: CartItem[];
  summary: CartSummaryData | null;
  paymentModes: Record<number, PaymentMode>;
};

export const useCartSummaryData = ({
  items,
  summary,
  paymentModes,
}: UseCartSummaryDataParams) => {
  const selectedItems = useMemo(
    () => getSelectedItems(items, summary),
    [items, summary]
  );

  const itemsBySeller = useMemo(
    () => groupItemsBySeller(selectedItems),
    [selectedItems]
  );

  const sellerTotals = useMemo(
    () => buildSellerTotals(itemsBySeller, summary),
    [itemsBySeller, summary]
  );

  const resolvedPaymentModes = useMemo(
    () => resolvePaymentModes(sellerTotals.sellers, paymentModes),
    [sellerTotals.sellers, paymentModes]
  );

  const hasDeliveryErrorsFlag = useMemo(
    () => hasDeliveryErrors(sellerTotals.sellers),
    [sellerTotals.sellers]
  );

  const hasPaymentErrorsFlag = useMemo(
    () => hasPaymentErrors(sellerTotals.sellers),
    [sellerTotals.sellers]
  );

  return {
    selectedItems,
    itemsBySeller,
    sellerTotals,
    resolvedPaymentModes,
    hasDeliveryErrors: hasDeliveryErrorsFlag,
    hasPaymentErrors: hasPaymentErrorsFlag,
  };
};
