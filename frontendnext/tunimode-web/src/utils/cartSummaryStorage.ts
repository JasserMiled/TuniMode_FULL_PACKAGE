"use client";

export type CartSummaryData = {
  selectedVariantIds: number[];
  deliveryModes: Record<number, "retrait" | "livraison" | "">;
  deliveryAddresses: Record<number, string>;
  deliveryPhones: Record<number, string>;
};

const CART_SUMMARY_STORAGE_KEY = "tunimode_cart_summary_v1";

export const readCartSummary = (): CartSummaryData | null => {
  if (typeof window === "undefined") return null;
  const raw = window.sessionStorage.getItem(CART_SUMMARY_STORAGE_KEY);
  if (!raw) return null;
  try {
    const data = JSON.parse(raw) as CartSummaryData;
    if (!Array.isArray(data?.selectedVariantIds)) return null;
    return data;
  } catch {
    return null;
  }
};

export const writeCartSummary = (data: CartSummaryData) => {
  if (typeof window === "undefined") return;
  window.sessionStorage.setItem(
    CART_SUMMARY_STORAGE_KEY,
    JSON.stringify(data)
  );
};

export const clearCartSummary = () => {
  if (typeof window === "undefined") return;
  window.sessionStorage.removeItem(CART_SUMMARY_STORAGE_KEY);
};
