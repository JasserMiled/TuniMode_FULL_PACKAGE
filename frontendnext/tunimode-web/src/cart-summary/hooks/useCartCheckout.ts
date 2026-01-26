import { useCallback } from "react";
import { useRouter } from "next/navigation";
import { clearCartSummary } from "@/src/utils/cartSummaryStorage";
import type { CartSummaryData } from "@/src/utils/cartSummaryStorage";
import type { PaymentMode } from "@/src/cart-summary/domain/types";

type CheckoutClassicPayload = {
  variantIds: number[];
  deliveryModes?: Record<number, "retrait" | "livraison" | "">;
  deliveryAddresses?: Record<number, string>;
  deliveryPhones?: Record<number, string>;
  paymentModes?: Record<number, PaymentMode>;
};

type UseCartCheckoutParams = {
  summary: CartSummaryData | null;
  resolvedPaymentModes: Record<number, PaymentMode>;
  checkoutClassic: (payload: CheckoutClassicPayload) => Promise<void>;
};

export const useCartCheckout = ({
  summary,
  resolvedPaymentModes,
  checkoutClassic,
}: UseCartCheckoutParams) => {
  const router = useRouter();

  const handleConfirmCheckout = useCallback(async () => {
    if (!summary) return;

    await checkoutClassic({
      variantIds: summary.selectedVariantIds,
      deliveryModes: summary.deliveryModes,
      deliveryAddresses: summary.deliveryAddresses,
      deliveryPhones: summary.deliveryPhones,
      paymentModes: resolvedPaymentModes,
    });

    clearCartSummary();
    router.push("/cart");
  }, [checkoutClassic, resolvedPaymentModes, router, summary]);

  return { handleConfirmCheckout };
};
