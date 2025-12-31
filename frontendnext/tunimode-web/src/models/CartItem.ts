import { Listing } from "./Listing";
import type { Color } from "@/src/models/Color";

export type CartItem = {
  id: number;
  userId: number;
  variantId: number;
  productId: number;
  sellerId: number;
  quantity: number;
  price: number;
  createdAt: string;
  updatedAt: string;

  variant?: {
    id: number;
    sku?: string | null;
    color?: Color | null;
    size?: string | null;
  };

  product: Listing;
};
