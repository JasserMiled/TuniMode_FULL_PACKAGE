import type { Color } from "@/src/models/Color";

export interface Order {
  id: number;
  listingId: number;
  listingTitle: string;
  quantity: number;
  unitPrice?: number | null;
  deliveryPrice?: number | null;
  totalAmount: number;
  status: string;
  receptionMode: string;
  createdAt: string;
  orderReference?: string | null;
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
}
