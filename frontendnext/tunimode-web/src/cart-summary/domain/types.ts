import type { CartItem } from "@/src/models/CartItem";
import type { CartSummaryData } from "@/src/utils/cartSummaryStorage";

export type PaymentMode = "main_propre" | "en_ligne";
export type DeliveryMode = "retrait" | "livraison" | "";

export type SellerSummary = {
  sellerId: number;
  sellerName: string;
  items: CartItem[];
  paymentInPerson: boolean;
  paymentOnline: boolean;
  mode?: DeliveryMode;
  address?: string;
  phone?: string;
  subtotal: number;
  shipping: number;
  total: number;
};

export type SellerTotals = {
  sellers: SellerSummary[];
  globalTotal: number;
  globalShipping: number;
};

export type CartSummaryInput = CartSummaryData | null;
