export type ListingVariant = {
  id: number;
  sku: string | null;
  color: string | null;
  size: string | null;
  price: number | null;
  images: string[];
};

export type ListingColor = {
  id: number;
  name: string;
  hex_code: string;
};

export interface Listing {
  id: number;
  sellerId: number;
  userId: number;

  title: string;
  description: string | null;

  price: number;

  imageUrl: string | null;        // ✅ nullable, jamais undefined
  imageUrls: string[];            // ✅ toujours présent

  sizes: string[];
  colors: ListingColor[];

  gender: string | null;
  condition: string | null;
  categoryId: number | null;
  city: string | null;

  deliveryAvailable: boolean;
  pickupOnSite: boolean;
  acceptOffers?: boolean;

  categoryName: string | null;
  sellerName: string | null;

  status: string | null;
  isDeleted: boolean;

  referenceCode: string | null;   // ✅ PLUS optionnel

  sellerRating: number | null;
  sellerReviewsCount: number | null;

  createdAt: string | null;

  variants: ListingVariant[];     // ✅ tableau toujours présent
}
