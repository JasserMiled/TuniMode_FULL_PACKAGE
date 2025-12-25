import { Listing } from "@/src/models/Listing";

export type Offer = {
  id: number;
  productId: number;
  buyerId: number;
  sellerId: number;
  status: string;
  lastPrice: number;
  lastSenderId?: number | null;
  expiresAt?: string | null;
  createdAt?: string | null;
  updatedAt?: string | null;
  product: Listing;
};
