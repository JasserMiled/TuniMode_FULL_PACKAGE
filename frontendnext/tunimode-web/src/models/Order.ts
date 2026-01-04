import type { Color } from "@/src/models/Color";

export type OrderItem = {
  variantId: number;
  listingId: number;
  listingTitle: string;
  listingReferenceCode?: string | null;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  color?: Color | null;
  size?: string | null;
};

export interface Order {
  id: number;
  listingId: number;
  listingTitle: string;
  quantity: number;
  totalAmount: number;
  status: string;
  receptionMode: string;
  createdAt: string;
  orderReference?: string | null;
  sellerOrderReference?: string | null;
  listingReferenceCode?: string | null;
  sellerId?: number | null;
  sellerName?: string | null;
  clientId?: number | null;
  clientName?: string | null;
  color?: Color | null;
  size?: string | null;
  shippingAddress?: string | null;
  phone?: string | null;
  clientNote?: string | null;
  orderType?: string | null;
  defaultTotalAmount?: number | null;
  proposedTotalAmount?: number | null;
  offerId?: number | null;
  items?: OrderItem[];
  shippingPrice?: number | null;
}
