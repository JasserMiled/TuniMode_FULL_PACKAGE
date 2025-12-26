import { Listing } from "@/src/models/Listing";

export type Offer = {
  id: number;
  productId: number;
  buyerId: number;
  sellerId: number;
  buyerName?: string | null;   // ✅ AJOUT
  sellerName?: string | null;  // ✅ AJOUT
  defaultPrice?: number | null; 
  receptionMode?: "livraison" | "retrait" | null;
  quantity: number;
  status: string;
  lastPrice: number;
  lastSenderId?: number | null;
  expiresAt?: string | null;
  createdAt?: string | null;
  updatedAt?: string | null;
  product: Listing;
};
