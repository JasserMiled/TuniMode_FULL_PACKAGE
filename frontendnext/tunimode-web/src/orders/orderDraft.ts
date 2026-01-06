export type OrderDraft = {
  listingId: number;
  variantId: number;
  quantity: number;
  deliveryMode: "retrait" | "livraison" | "";
  deliveryAvailable: boolean;
  pickupOnSite: boolean;
  paymentMode: "main_propre" | "en_ligne";
  paymentInPerson: boolean;
  paymentOnline: boolean;
  deliveryAddress?: string;
  deliveryPhone?: string;
  selectedSize: string | null;
  selectedColorId: string | null;
  selectedColorName?: string | null;
  unitPrice: number;
  listingTitle: string;
  listingImageUrl: string | null;
  shippingPrice?: number | null;
  freeShippingThreshold?: number | null;
  createdAt: string;
};

const ORDER_DRAFT_KEY = "tunimode.orderDraft";

export const saveOrderDraft = (draft: OrderDraft) => {
  if (typeof window === "undefined") return;
  window.sessionStorage.setItem(ORDER_DRAFT_KEY, JSON.stringify(draft));
};

export const loadOrderDraft = (): OrderDraft | null => {
  if (typeof window === "undefined") return null;
  const raw = window.sessionStorage.getItem(ORDER_DRAFT_KEY);
  if (!raw) return null;

  try {
    const parsed = JSON.parse(raw) as OrderDraft;
    if (!parsed?.listingId || !parsed?.variantId || !parsed?.quantity) {
      return null;
    }
  if (parsed.paymentInPerson === undefined) {
    parsed.paymentInPerson = true;
  }
    if (parsed.paymentOnline === undefined) {
      parsed.paymentOnline = false;
    }
    if (parsed.deliveryMode === undefined) {
      parsed.deliveryMode = "";
    }
    if (parsed.deliveryAvailable === undefined) {
      parsed.deliveryAvailable = false;
    }
  if (parsed.pickupOnSite === undefined) {
    parsed.pickupOnSite = false;
  }
  if (!parsed.paymentMode) {
    parsed.paymentMode = parsed.paymentInPerson ? "main_propre" : "en_ligne";
  }
    return parsed;
  } catch (error) {
    return null;
  }
};

export const clearOrderDraft = () => {
  if (typeof window === "undefined") return;
  window.sessionStorage.removeItem(ORDER_DRAFT_KEY);
};
