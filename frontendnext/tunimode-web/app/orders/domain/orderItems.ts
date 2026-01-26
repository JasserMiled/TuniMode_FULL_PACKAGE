import { Listing } from "@/src/models/Listing";
import { Order, OrderItem } from "@/src/models/Order";

export const toOrderItems = (orderValue: Order | null): OrderItem[] => {
  if (!orderValue) return [];
  if (orderValue.items && orderValue.items.length > 0) {
    return orderValue.items;
  }

  return [
    {
      variantId: orderValue.listingId,
      listingId: orderValue.listingId,
      listingTitle: orderValue.listingTitle,
      listingReferenceCode: orderValue.listingReferenceCode,
      quantity: orderValue.quantity,
      unitPrice: orderValue.totalAmount,
      totalPrice: orderValue.totalAmount,
      color: orderValue.color,
      size: orderValue.size,
    },
  ];
};

export const getItemLabel = (item: OrderItem) => {
  const sizeLabel = item.size ? item.size : null;
  const colorLabel = item.color?.name ? item.color.name : null;
  const variantLabel = [sizeLabel, colorLabel].filter(Boolean).join(" / ");

  return variantLabel ? `${item.listingTitle} (${variantLabel})` : item.listingTitle;
};

export const buildListingStub = (item: OrderItem): Listing => ({
  id: item.listingId,
  sellerId: 0,
  userId: 0,
  title: item.listingTitle,
  description: null,
  price: Number(item.unitPrice ?? item.totalPrice ?? 0),
  imageUrl: null,
  imageUrls: [],
  sizes: [],
  colors: [],
  gender: null,
  condition: null,
  categoryId: null,
  city: null,
  deliveryAvailable: false,
  pickupOnSite: false,
  acceptOffers: false,
  shippingPrice: null,
  freeShippingThreshold: null,
  categoryName: null,
  sellerName: null,
  status: null,
  isDeleted: false,
  referenceCode: item.listingReferenceCode ?? null,
  sellerRating: null,
  sellerReviewsCount: null,
  createdAt: null,
  variants: [],
});
