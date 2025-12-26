import { Listing } from "./Listing";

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
    color?: string | null;
    size?: string | null;
  };

  product: Listing;
};
