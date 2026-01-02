import { Listing, ListingVariant } from "@/src/models/Listing";
import type { Color } from "@/src/models/Color";
import { Offer } from "@/src/models/Offer";
import { Order } from "@/src/models/Order";
import { Review } from "@/src/models/Review";
import { User } from "@/src/models/User";
import { API_BASE_URL } from "@/src/services/httpClient";

export const normalizeImageUrl = (url?: string | null) => {
  if (!url) return null;

  const trimmed = url.trim();
  if (!trimmed) return null;

  // ✅ Déjà une URL absolue → on garde
  if (/^https?:\/\//i.test(trimmed)) {
    return trimmed;
  }

  // ✅ Chemin uploads → on préfixe avec l’API
  if (trimmed.startsWith("/uploads")) {
    if (!API_BASE_URL) return trimmed;
    return `${API_BASE_URL}${trimmed}`;
  }

  // fallback
  return trimmed;
};

export const resolveImageUrl = (url?: string | null) => normalizeImageUrl(url);

type ImageLike = { url?: string | null } | string;

const parseOptionalNumber = (value: unknown) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
};

const normalizeColor = (color: unknown): Color | null => {
  if (!color) return null;

  if (typeof color === "number") {
    return {
      id: color,
      name: String(color),
      hex_code: "",
    };
  }

  if (typeof color === "string") {
    return {
      id: 0,
      name: color,
      hex_code: color,
    };
  }

  const name = String((color as { name?: string; color?: string }).name ?? (color as { color?: string }).color ?? "")
    .trim();
  if (!name) return null;

  const hex_code = String(
    (color as { hex_code?: string; hexCode?: string; hex?: string }).hex_code ??
      (color as { hexCode?: string }).hexCode ??
      (color as { hex?: string }).hex ??
      name
  ).trim();
  const parsedId = Number((color as { id?: number }).id ?? 0);

  const primaryColor = primaryItem?.color ?? normalizeColor(order.color);
  const primarySize = primaryItem?.size ?? order.size ?? null;

  return {
    id: Number.isFinite(parsedId) ? parsedId : 0,
    name,
    hex_code,
  };
};

const normalizeListingColors = (colors: unknown): Color[] => {
  if (!Array.isArray(colors)) return [];

  return colors
    .map((color) => normalizeColor(color))
    .filter((color): color is Color => Boolean(color));
};

export type UserLike = Partial<User> & {
  avatar_url?: string | null;
  seller_id?: number | null;
  client_id?: number | null;
  sellerId?: number | null;
  clientId?: number | null;
  user_id?: number | null;
  reviews_count?: number | null;
  is_verified?: boolean | null;
  seller_description?: string | null;
  business_name?: string | null;
  seller_description_html?: string | null;
};

export const normalizeUser = (user: UserLike): User => ({
  id: user.id ?? 0,
  name: user.name ?? "",
  email: user.email ?? "",
  role: user.role ?? "client",
  sellerId: user.sellerId ?? user.seller_id ?? null,
  clientId: user.clientId ?? user.client_id ?? null,
  phone: user.phone ?? null,
  rating: user.rating ?? null,
  reviewsCount: user.reviewsCount ?? user.reviews_count ?? 0,
  isVerified: user.isVerified ?? user.is_verified ?? false,
  avatarUrl: resolveImageUrl(user.avatarUrl ?? user.avatar_url ?? null),
  address: user.address ?? null,
  businessName:
    user.businessName ??
    (user as { business_name?: string | null }).business_name ??
    null,
  description:
    user.description ??
    (user as { seller_description?: string | null }).seller_description ??
    (user as { seller_description_html?: string | null }).seller_description_html ??
    null,
  dateOfBirth:
    user.dateOfBirth ??
    (user as { date_of_birth?: string | null }).date_of_birth ??
    null,
});

export type ListingLike = Partial<Listing> & {
  image_urls?: string[];
  images?: ImageLike[];
  image?: string | null;
  image_url?: string | null;
  mainImage?: string | null;
  thumbnailUrl?: string | null;
  delivery_available?: boolean;
  pickup_on_site?: boolean;
  accept_offers?: boolean;
  category_name?: string | null;
  seller_name?: string | null;
  seller_id?: number;
  user_id?: number;
  listing_id?: number;
  is_deleted?: boolean;
  status?: string | null;
  reference_code?: string | null;
  category_id?: number | null;
  variants?: ListingVariantLike[];
  listing_variants?: ListingVariantLike[];
  listingVariants?: ListingVariantLike[];
};

type ListingVariantLike = Partial<ListingVariant> & {
  variant_id?: number;
  variant_sku?: string | null;
  variant_color?: Color | string | null;
  variant_size?: string | null;
  variant_price?: number | string | null;
  images?: ImageLike[];
  variant_images?: ImageLike[];
};

const extractImageUrls = (listing: ListingLike) => {
  if (Array.isArray(listing.imageUrls) && listing.imageUrls.length > 0) {
    return listing.imageUrls;
  }

  if (Array.isArray(listing.image_urls) && listing.image_urls.length > 0) {
    return listing.image_urls;
  }

  if (Array.isArray(listing.images) && listing.images.length > 0) {
    return listing.images
      .map((img) => (typeof img === "string" ? img : img?.url ?? null))
      .filter((url): url is string => Boolean(url));
  }

  if (Array.isArray(listing.variants) && listing.variants.length > 0) {
    return listing.variants
      .flatMap((variant) => {
        const variantImages = variant.images ?? variant.variant_images ?? [];
        return variantImages
          .map((img) => (typeof img === "string" ? img : img?.url ?? null))
          .filter((url): url is string => Boolean(url));
      })
      .filter((url): url is string => Boolean(url));
  }

  return [] as string[];
};

export const extractListingImage = (listing: ListingLike): string | null => {
  const raw =
    listing.imageUrl ||
    listing.image_url ||
    listing.image ||
    listing.mainImage ||
    listing.thumbnailUrl ||
    (listing.images?.length
      ? typeof listing.images[0] === "string"
        ? listing.images[0]
        : listing.images[0]?.url ?? null
      : null) ||
    (listing.variants?.length
      ? (() => {
          const firstVariantImage =
            listing.variants
              .flatMap((variant) => variant.images ?? variant.variant_images ?? [])
              .map((img) => (typeof img === "string" ? img : img?.url ?? null))
              .find((url) => Boolean(url)) ?? null;
          return firstVariantImage;
        })()
      : null) ||
    (listing.imageUrls?.length
      ? typeof listing.imageUrls[0] === "string"
        ? listing.imageUrls[0]
        : (listing.imageUrls[0] as { url?: string | null })?.url ?? null
      : null) ||
    (listing.image_urls?.length ? listing.image_urls[0] : null);

  return resolveImageUrl(raw);
};

export const normalizeListing = (listing: ListingLike): Listing => {
  const primaryImage = extractListingImage(listing);
  const resolvedImages = extractImageUrls(listing)
    .map(resolveImageUrl)
    .filter((url): url is string => Boolean(url));

  const imageUrls = Array.from(
    new Set(
      (primaryImage ? [primaryImage, ...resolvedImages] : resolvedImages).filter(
        (url): url is string => Boolean(url)
      )
    )
  );

  const sellerId =
    listing.sellerId ??
    listing.seller_id ??
    listing.userId ??
    listing.user_id ??
    0;

  const rawVariants =
    listing.variants ?? listing.listingVariants ?? listing.listing_variants ?? [];
  const variants = rawVariants
    .map((variant) => ({
      id: Number(variant.id ?? variant.variant_id ?? 0),
      sku: variant.sku ?? variant.variant_sku ?? null,
      color: normalizeColor(variant.color ?? variant.variant_color),
      size: variant.size ?? variant.variant_size ?? null,
      price: parseOptionalNumber(variant.price ?? variant.variant_price),
      images: (variant.images ?? variant.variant_images ?? [])
        .map((img) => (typeof img === "string" ? img : img?.url ?? null))
        .filter((url): url is string => Boolean(url))
        .map(resolveImageUrl)
        .filter((url): url is string => Boolean(url)),
    }))
    .filter((variant) => Number.isInteger(variant.id) && variant.id > 0);

  return {
    id: listing.id ?? listing.listing_id ?? 0,

    sellerId,
    userId: sellerId,

    title: listing.title ?? "",

    description: listing.description ?? null,
    gender: listing.gender ?? null,
    condition: listing.condition ?? null,
    city: listing.city ?? null,

    createdAt:
      listing.createdAt ??
      (listing as { created_at?: string | null }).created_at ??
      null,

    price: listing.price ?? 0,
    sizes: listing.sizes ?? [],
    colors: normalizeListingColors(listing.colors ?? []),

    categoryId:
      listing.categoryId ??
      (listing as { category_id?: number | null }).category_id ??
      null,

    deliveryAvailable:
      listing.deliveryAvailable ?? listing.delivery_available ?? false,
    pickupOnSite: listing.pickupOnSite ?? listing.pickup_on_site ?? true,

    acceptOffers: Boolean(listing.acceptOffers ?? listing.accept_offers ?? false),
    shippingPrice: parseOptionalNumber(
      listing.shippingPrice ?? listing.shipping_price
    ),
    freeShippingThreshold: parseOptionalNumber(
      listing.freeShippingThreshold ?? listing.free_shipping_threshold
    ),

    categoryName:
      listing.categoryName ??
      (listing as { category_name?: string | null }).category_name ??
      null,

    sellerName:
      listing.sellerName ??
      (listing as { seller_name?: string | null }).seller_name ??
      null,

    sellerRating: listing.sellerRating ?? null,
    sellerReviewsCount: listing.sellerReviewsCount ?? null,

    status: listing.status ?? null,

    isDeleted:
      listing.isDeleted ??
      listing.is_deleted ??
      (listing.status ? listing.status === "deleted" : false),

    referenceCode:
      listing.referenceCode ??
      (listing as { reference_code?: string | null }).reference_code ??
      null,

    imageUrl: primaryImage ?? imageUrls[0] ?? "",
    imageUrls,

    variants,
  };
};

export type OrderLike = Partial<Order> & {
  listing_id?: number;
  listing_title?: string | null;
  listing_reference_code?: string | null;
  reference?: string | null;
  order_reference?: string | null;
  total_amount?: number;
  reception_mode?: string | null;
  created_at?: string;
  seller_id?: number | null;
  client_id?: number | null;
  client_note?: string | null;
  shipping_address?: string | null;
  order_type?: string | null;
  default_total_amount?: number | null;
  proposed_total_amount?: number | null;
  offer_id?: number | null;
  items?: Array<{
    variant_id?: number;
    variantId?: number;
    listing_id?: number;
    listingId?: number;
    listing_title?: string | null;
    listingTitle?: string | null;
    listing_reference_code?: string | null;
    listingReferenceCode?: string | null;
    quantity?: number;
    unit_price?: number;
    unitPrice?: number;
    total_price?: number;
    totalPrice?: number;
    color?: Color | string | null;
    size?: string | null;
  }>;
  shipping_price?: number | null;
};

export type OfferLike = Partial<Offer> & {
  product_id?: number;
  buyer_id?: number;
  seller_id?: number;
  last_price?: number;
  last_sender_id?: number | null;
  expires_at?: string | null;
  created_at?: string | null;
  updated_at?: string | null;
  product?: ListingLike;
  color?: Color | string | null;
};

const toNumberOr = (value: unknown, fallback: number | null) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
};

export const normalizeOffer = (offer: OfferLike): Offer => ({
  id: toNumberOr(offer.id, 0) ?? 0,
  productId: toNumberOr(offer.productId ?? offer.product_id, 0) ?? 0,
  buyerId: toNumberOr(offer.buyerId ?? offer.buyer_id, 0) ?? 0,
  sellerId: toNumberOr(offer.sellerId ?? offer.seller_id, 0) ?? 0,
  quantity: toNumberOr(offer.quantity, 1) ?? 1,
  status: offer.status ?? "OFFER_SUBMITTED",
  lastPrice: Number(offer.lastPrice ?? offer.last_price ?? 0),
  lastSenderId:
    toNumberOr(offer.lastSenderId ?? offer.last_sender_id, null) ?? null,
  expiresAt:
    offer.expiresAt ?? (offer as { expires_at?: string | null }).expires_at ?? null,
  createdAt:
    offer.createdAt ?? (offer as { created_at?: string | null }).created_at ?? null,
  updatedAt:
    offer.updatedAt ?? (offer as { updated_at?: string | null }).updated_at ?? null,
  color: normalizeColor(offer.color),
  product: normalizeListing(offer.product ?? {}),
});

export const normalizeOrder = (order: OrderLike): Order => {
  const totalAmount = toNumberOr(order.totalAmount ?? order.total_amount, 0) ?? 0;
  const defaultTotal = toNumberOr(
    order.defaultTotalAmount ?? order.default_total_amount,
    totalAmount
  );
  const items =
    order.items?.map((item) => ({
      variantId: toNumberOr(item.variantId ?? item.variant_id, 0) ?? 0,
      listingId: toNumberOr(item.listingId ?? item.listing_id, 0) ?? 0,
      listingTitle:
        item.listingTitle ?? item.listing_title ?? "Annonce supprimée",
      listingReferenceCode:
        item.listingReferenceCode ??
        item.listing_reference_code ??
        null,
      quantity: toNumberOr(item.quantity, 0) ?? 0,
      unitPrice: toNumberOr(item.unitPrice ?? item.unit_price, 0) ?? 0,
      totalPrice: toNumberOr(item.totalPrice ?? item.total_price, 0) ?? 0,
      color: normalizeColor(item.color),
      size: item.size ?? null,
    })) ?? [];
  const primaryItem = items[0];
  const totalQuantity = items.reduce((sum, item) => sum + item.quantity, 0);

  return {
    id: order.id ?? 0,
    listingId:
      primaryItem?.listingId ??
      order.listingId ??
      order.listing_id ??
      0,
    listingTitle:
      primaryItem?.listingTitle ??
      order.listingTitle ??
      order.listing_title ??
      "Annonce supprimée",
    quantity: totalQuantity || order.quantity || 0,
    totalAmount,
    defaultTotalAmount: defaultTotal,
    proposedTotalAmount: toNumberOr(
      order.proposedTotalAmount ?? order.proposed_total_amount,
      null
    ),
    orderType: order.orderType ?? order.order_type ?? "STANDARD_ORDER",
    status: order.status ?? "pending",
    receptionMode: order.receptionMode ?? order.reception_mode ?? "retrait",
    createdAt: order.createdAt ?? order.created_at ?? new Date().toISOString(),
    orderReference:
      order.orderReference ??
      order.reference ??
      order.order_reference ??
      null,
    listingReferenceCode:
      order.listingReferenceCode ?? order.listing_reference_code ?? null,
    sellerId: order.sellerId ?? order.seller_id ?? null,
    clientId: order.clientId ?? order.client_id ?? null,
    color: primaryColor,
    size: primarySize,
    shippingAddress: order.shippingAddress ?? order.shipping_address ?? null,
    phone: order.phone ?? null,
    clientNote: order.clientNote ?? order.client_note ?? null,
    offerId: toNumberOr(order.offerId ?? order.offer_id, null),
    items,
    shippingPrice: toNumberOr(order.shippingPrice ?? order.shipping_price, null),
  };
};

export type ReviewLike = Partial<Review> & {
  order_id?: number;
  reviewer_id?: number;
  reviewee_id?: number;
  created_at?: string;
  reviewer_name?: string | null;
  order_reference?: string | null;
  reviewer_avatar_url?: string | null;
};

export const normalizeReview = (review: ReviewLike): Review => ({
  id: review.id ?? 0,
  orderId: review.orderId ?? review.order_id ?? null,
  orderReference: review.orderReference ?? review.order_reference ?? null,
  reviewerId: review.reviewerId ?? review.reviewer_id ?? 0,
  revieweeId: review.revieweeId ?? review.reviewee_id ?? 0,
  rating: review.rating ?? 0,
  comment: review.comment ?? null,
  createdAt: review.createdAt ?? review.created_at ?? new Date().toISOString(),
  reviewerName: review.reviewerName ?? review.reviewer_name ?? null,
  reviewerAvatarUrl: resolveImageUrl(
    review.reviewerAvatarUrl ?? review.reviewer_avatar_url ?? null
  ),
});
