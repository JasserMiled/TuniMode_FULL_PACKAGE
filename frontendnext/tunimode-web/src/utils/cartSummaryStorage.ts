"use client";

import { readJson, removeStoredItem, writeJson } from "@/src/utils/storage";

export type CartSummaryData = {
  selectedVariantIds: number[];
  deliveryModes: Record<number, "retrait" | "livraison" | "">;
  deliveryAddresses: Record<number, string>;
  deliveryPhones: Record<number, string>;
  paymentModes: Record<number, "main_propre" | "en_ligne">;
};

const CART_SUMMARY_STORAGE_KEY = "tunimode_cart_summary_v1";

export const readCartSummary = (): CartSummaryData | null => {
  const data = readJson<CartSummaryData>(CART_SUMMARY_STORAGE_KEY, "session");
  if (!Array.isArray(data?.selectedVariantIds)) return null;
  return {
    ...data,
    paymentModes: data.paymentModes ?? {},
  };
};

export const writeCartSummary = (data: CartSummaryData) => {
  writeJson(CART_SUMMARY_STORAGE_KEY, "session", data);
};

export const clearCartSummary = () => {
  removeStoredItem(CART_SUMMARY_STORAGE_KEY, "session");
};
