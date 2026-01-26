import { useCallback, useEffect, useState } from "react";
import {
  CartSummaryData,
  readCartSummary,
  writeCartSummary,
} from "@/src/utils/cartSummaryStorage";
import type { PaymentMode } from "@/src/cart-summary/domain/types";

type UseCartSummaryStorage = {
  summary: CartSummaryData | null;
  paymentModes: Record<number, PaymentMode>;
  updatePaymentModes: (next: Record<number, PaymentMode>) => void;
  updateSummary: (next: CartSummaryData) => void;
};

export const useCartSummaryStorage = (): UseCartSummaryStorage => {
  const [summary, setSummary] = useState<CartSummaryData | null>(null);
  const [paymentModes, setPaymentModes] = useState<
    Record<number, PaymentMode>
  >({});

  useEffect(() => {
    const stored = readCartSummary();
    setSummary(stored);
    if (stored?.paymentModes) {
      setPaymentModes(stored.paymentModes);
    }
  }, []);

  const updateSummary = useCallback((next: CartSummaryData) => {
    setSummary(next);
    setPaymentModes(next.paymentModes ?? {});
    writeCartSummary(next);
  }, []);

  const updatePaymentModes = useCallback(
    (next: Record<number, PaymentMode>) => {
      setPaymentModes(next);
      if (!summary) return;
      const updated = {
        ...summary,
        paymentModes: next,
      };
      setSummary(updated);
      writeCartSummary(updated);
    },
    [summary]
  );

  return {
    summary,
    paymentModes,
    updatePaymentModes,
    updateSummary,
  };
};
