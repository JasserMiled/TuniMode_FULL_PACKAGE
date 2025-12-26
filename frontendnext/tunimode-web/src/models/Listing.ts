export type ListingVariant = {
  id: number;
  sku?: string | null;
  color?: string | null;
  size?: string | null;
  price?: number | null;
};

export interface Listing {
  id: number;
  sellerId: number;
  userId: number;
  title: string;
  description?: string | null;
  price: number;
  imageUrl: string;
  sizes: string[];
  colors: string[];
  gender?: string | null;
  condition?: string | null;
  categoryId?: number | null;
  city?: string | null;
  deliveryAvailable: boolean;
  acceptOffers?: boolean;
  categoryName?: string | null;
  sellerName?: string | null;
  imageUrls: string[];
  status?: string | null;
  isDeleted: boolean;
  referenceCode?: string | null;
  sellerRating?: number | null;
  sellerReviewsCount?: number | null;
  createdAt?: string | null;
  variants?: ListingVariant[];
}
