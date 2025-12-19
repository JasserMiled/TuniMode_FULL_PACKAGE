import { FavoriteCollections } from "@/src/models/Favorite";
import { Category } from "@/src/models/Category";
import { Listing } from "@/src/models/Listing";
import { Order } from "@/src/models/Order";
import { Review } from "@/src/models/Review";
import { User } from "@/src/models/User";
import { SellerStats } from "@/src/models/SellerStats";

const baseURL = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:4000";

export const normalizeImageUrl = (url?: string | null) => {
  if (!url) return null;
  const trimmed = url.trim();
  if (!trimmed) return null;

  const isAbsoluteHttp = /^https?:\/\//i.test(trimmed);
  const base = new URL(baseURL);

  if (trimmed.startsWith("/uploads")) {
    return trimmed;
  }

  if (isAbsoluteHttp) {
    try {
      const parsed = new URL(trimmed);
      if (parsed.origin === base.origin && parsed.pathname.startsWith("/uploads")) {
        return parsed.pathname + parsed.search;
      }
      return trimmed;
    } catch {
      return trimmed;
    }
  }

  try {
    const resolved = new URL(trimmed, base);
    if (resolved.origin === base.origin && resolved.pathname.startsWith("/uploads")) {
      return resolved.pathname + resolved.search;
    }
  } catch {
    // ignore and fallback
  }

  return trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
};

let authToken: string | null = null;
let currentUser: User | null = null;

const jsonHeaders = (withAuth = false) => {
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (withAuth && authToken) {
    headers["Authorization"] = `Bearer ${authToken}`;
  }
  return headers;
};

const handleResponse = async <T>(res: Response, defaultError: string): Promise<T> => {
  if (!res.ok) {
    let message = defaultError;
    try {
      const data = await res.json();
      message = (data as Record<string, unknown>)["message"] as string ?? message;
    } catch (e) {
      // ignore
    }
    throw new Error(message);
  }
  return res.json() as Promise<T>;
};

type PaginatedPayload<T> = {
  data?: T[];
  items?: T[];
  rows?: T[];
  total?: number;
  page?: number;
  pageSize?: number;
};

const extractArray = <T>(payload: unknown): T[] => {
  if (Array.isArray(payload)) return payload as T[];
  if (payload && typeof payload === "object") {
    const obj = payload as PaginatedPayload<T>;
    if (Array.isArray(obj.data)) return obj.data;
    if (Array.isArray(obj.items)) return obj.items;
    if (Array.isArray(obj.rows)) return obj.rows;
  }
  return [];
};

const extractPagination = <T>(payload: unknown) => {
  const items = extractArray<T>(payload);
  const meta =
    payload && typeof payload === "object"
      ? (payload as PaginatedPayload<T>)
      : {};

  return {
    items,
    total: typeof meta.total === "number" ? meta.total : items.length,
    page: typeof meta.page === "number" ? meta.page : 1,
    pageSize: typeof meta.pageSize === "number" ? meta.pageSize : items.length,
  };
};

const resolveImageUrl = (url?: string | null) => normalizeImageUrl(url);

type UserLike = Partial<User> & {
  avatar_url?: string | null;
  seller_id?: number | null;
  client_id?: number | null;
  sellerId?: number | null;
  clientId?: number | null;
  user_id?: number | null;
  seller_description?: string | null;
};

const normalizeUser = (user: UserLike): User => ({
  id: user.id ?? 0,
  name: user.name ?? "",
  email: user.email ?? "",
  role: user.role ?? "client",
  sellerId: user.sellerId ?? user.seller_id ?? null,
  clientId: user.clientId ?? user.client_id ?? null,
  phone: user.phone ?? null,
  
  rating: user.rating ?? null,
  reviewsCount: user.reviewsCount ?? user.reviews_count ?? 0,

  avatarUrl: resolveImageUrl(user.avatarUrl ?? user.avatar_url ?? null),
  address: user.address ?? null,
  businessName: user.businessName ?? (user as { business_name?: string | null }).business_name ?? null,
  description: user.description ?? (user as { seller_description?: string | null }).seller_description ?? null,
  dateOfBirth: user.dateOfBirth ?? (user as { date_of_birth?: string | null }).date_of_birth ?? null,
});


type ListingLike = Partial<Listing> & {
  image_urls?: string[];
  images?: Array<{ url?: string | null } | string>;
  image?: string | null;
  image_url?: string | null;
  mainImage?: string | null;
  thumbnailUrl?: string | null;
  delivery_available?: boolean;
  category_name?: string | null;
  seller_name?: string | null;
  seller_id?: number;
  user_id?: number;
  is_deleted?: boolean;
  status?: string | null;
};

export type ColorOption = {
  id: number;
  name: string;
  hex?: string | null;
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

  return [] as string[];
};
const extractListingImage = (listing: ListingLike): string | null => {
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
    (listing.imageUrls?.length
      ? typeof listing.imageUrls[0] === "string"
        ? listing.imageUrls[0]
        : (listing.imageUrls[0] as { url?: string | null })?.url ?? null
      : null) ||
    (listing.image_urls?.length ? listing.image_urls[0] : null);

  return resolveImageUrl(raw);
};

const normalizeListing = (listing: ListingLike): Listing => {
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

  return {
    ...listing,
    sellerId,
    userId: sellerId,
    title: listing.title ?? "",
    createdAt:
      listing.createdAt ??
      (listing as { created_at?: string | null }).created_at ??
      null,
    price: listing.price ?? 0,
    sizes: listing.sizes ?? [],
    colors: listing.colors ?? [],
    categoryId: listing.categoryId ?? (listing as { category_id?: number | null })?.category_id ?? null,
    deliveryAvailable: listing.deliveryAvailable ?? listing.delivery_available ?? false,
    categoryName: listing.categoryName ?? listing.category_name ?? null,
    sellerName: listing.sellerName ?? listing.seller_name ?? null,
    status: listing.status ?? null,
    isDeleted:
      listing.isDeleted ?? listing.is_deleted ?? (listing.status ? listing.status === "deleted" : false),
    referenceCode: listing.referenceCode ?? (listing as { reference_code?: string | null }).reference_code ?? null,
    imageUrl: primaryImage ?? imageUrls[0] ?? "",
    imageUrls,
  };
};

type OrderLike = Partial<Order> & {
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
};

const normalizeOrder = (order: OrderLike): Order => ({
  id: order.id ?? 0,
  listingId: order.listingId ?? order.listing_id ?? 0,
  listingTitle: order.listingTitle ?? order.listing_title ?? "Annonce supprimée",
  quantity: order.quantity ?? 0,
  totalAmount: order.totalAmount ?? order.total_amount ?? 0,
  status: order.status ?? "pending",
  receptionMode: order.receptionMode ?? order.reception_mode ?? "retrait",
  createdAt: order.createdAt ?? order.created_at ?? new Date().toISOString(),
  orderReference:
    order.orderReference ??
    order.reference ??
    order.order_reference ??
    null,
  listingReferenceCode: order.listingReferenceCode ?? order.listing_reference_code ?? null,
  sellerId: order.sellerId ?? order.seller_id ?? null,
  clientId: order.clientId ?? order.client_id ?? null,
  color: order.color ?? null,
  size: order.size ?? null,
  shippingAddress: order.shippingAddress ?? order.shipping_address ?? null,
  phone: order.phone ?? null,
  clientNote:
    order.clientNote ??
    order.client_note ??
    null,
});

type ReviewLike = Partial<Review> & {
  order_id?: number;
  reviewer_id?: number;
  reviewee_id?: number;
  created_at?: string;
  reviewer_name?: string | null;
  order_reference?: string | null;
  reviewer_avatar_url?: string | null;
};

const normalizeReview = (review: ReviewLike): Review => ({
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

export const ApiService = {
  get baseUrl() {
    return baseURL;
  },
  resolveImageUrl(url?: string | null) {
    return resolveImageUrl(url);
  },
  extractListingImage(listing: ListingLike) {
    return extractListingImage(listing);
  },
  get token() {
    return authToken;
  },
  get user() {
    return currentUser;
  },
  setAuth(token: string | null, user?: User | null) {
    authToken = token;
    if (user !== undefined) {
      currentUser = user ? normalizeUser(user) : null;
    }
  },

  async register(payload: {
    fullName?: string;
    name?: string;
    profileName?: string;
    email: string;
    password: string;
    confirmPassword: string;
    role: "seller" | "client";
    phone: string;
    address?: string;
    businessName?: string;
    dateOfBirth?: string;
  }): Promise<{ ok: boolean; message?: string }> {
    try {
      const res = await fetch(`${baseURL}/api/auth/register`, {
        method: "POST",
        headers: jsonHeaders(),
        body: JSON.stringify({
          name: payload.fullName ?? payload.name,
          fullName: payload.fullName ?? payload.name,
          profileName: payload.profileName,
          email: payload.email,
          password: payload.password,
          confirmPassword: payload.confirmPassword,
          role: payload.role,
          phone: payload.phone,
          address: payload.address,
          businessName: payload.businessName,
          dateOfBirth: payload.dateOfBirth,
        }),
      });

      if (res.status === 201 || res.status === 200) {
        return { ok: true };
      }

      let message: string | undefined;
      try {
        const data = await res.json();
        message = (data as Record<string, unknown>)["message"] as string | undefined;
      } catch (err) {
        message = undefined;
      }

      return { ok: false, message: message ?? "Inscription impossible" };
    } catch (err) {
      return {
        ok: false,
        message: err instanceof Error ? err.message : "Inscription impossible",
      };
    }
  },

  async login(payload: { email: string; password: string }): Promise<boolean> {
    const res = await fetch(`${baseURL}/api/auth/login`, {
      method: "POST",
      headers: jsonHeaders(),
      body: JSON.stringify(payload),
    });

    if (!res.ok) return false;
    const data = (await res.json()) as { user: User; token: string };
    currentUser = normalizeUser(data.user);
    authToken = data.token;
    return true;
  },

  logout() {
    authToken = null;
    currentUser = null;
  },

  async uploadProfileImage(file: File): Promise<string> {
    const form = new FormData();
    form.append("image", file);
    const res = await fetch(`${baseURL}/api/upload/image`, {
      method: "POST",
      headers: authToken ? { Authorization: `Bearer ${authToken}` } : undefined,
      body: form,
    });
    const data = await handleResponse<{ url: string }>(res, "Upload impossible");
    return resolveImageUrl(data.url) ?? data.url;
  },

  async updateProfile(payload: {
    name?: string;
    address?: string;
    email?: string;
    phone?: string;
    currentPassword?: string;
    newPassword?: string;
    avatarUrl?: string;
    businessName?: string | null;
    description?: string | null;
    dateOfBirth?: string | null;
  }): Promise<User> {
    const res = await fetch(`${baseURL}/api/auth/me`, {
      method: "PUT",
      headers: jsonHeaders(true),
      body: JSON.stringify({
        name: payload.name,
        address: payload.address,
        email: payload.email,
        phone: payload.phone,
        current_password: payload.currentPassword,
        new_password: payload.newPassword,
        avatar_url: payload.avatarUrl,
        business_name: payload.businessName,
        description: payload.description,
        date_of_birth: payload.dateOfBirth,
      }),
    });
    const data = await handleResponse<{ user?: User } & Record<string, unknown>>(res, "Mise à jour impossible");
    const updated = normalizeUser(data.user ?? (data as unknown as User));
    currentUser = updated;
    return updated;
  },

  async deleteAccount(): Promise<void> {
    const res = await fetch(`${baseURL}/api/auth/me`, {
      method: "DELETE",
      headers: jsonHeaders(true),
    });
    if (!res.ok) {
      const data = await res.json();
      throw new Error((data as Record<string, unknown>)["message"] as string ?? "Suppression impossible");
    }
    authToken = null;
    currentUser = null;
  },

  async fetchFavorites(params?: { limit?: number; offset?: number }): Promise<FavoriteCollections> {
    const queryParams = new URLSearchParams();

    if (params?.limit !== undefined) {
      queryParams.set("limit", String(params.limit));
    }

    if (params?.offset !== undefined) {
      queryParams.set("offset", String(params.offset));
    }

    const url = queryParams.toString()
      ? `${baseURL}/api/favorites/me?${queryParams.toString()}`
      : `${baseURL}/api/favorites/me`;

    const res = await fetch(url, {
      headers: jsonHeaders(true),
    });
    const data = await handleResponse<FavoriteCollections>(
      res,
      "Impossible de charger vos favoris"
    );

    const listingsPayload = extractPagination<ListingLike>(
      (data as { listings?: unknown }).listings
    );
    const sellersPayload = extractPagination<UserLike>(
      (data as { sellers?: unknown }).sellers
    );

    return {
      listings: listingsPayload.items.map(normalizeListing),
      sellers: sellersPayload.items.map((seller) =>
        normalizeUser({
          ...seller,
          role: "seller",
          sellerId: seller.sellerId ?? seller.seller_id ?? seller.id ?? null,
          clientId: null,
        })
      ),
    };
  },

  async addFavoriteListing(listingId: number): Promise<boolean> {
    const res = await fetch(`${baseURL}/api/favorites/listings/${listingId}`, {
      method: "POST",
      headers: jsonHeaders(true),
    });
    return res.ok;
  },

  async removeFavoriteListing(listingId: number): Promise<boolean> {
    const res = await fetch(`${baseURL}/api/favorites/listings/${listingId}`, {
      method: "DELETE",
      headers: jsonHeaders(true),
    });
    return res.ok;
  },

  async addFavoriteSeller(sellerId: number): Promise<boolean> {
    const res = await fetch(`${baseURL}/api/favorites/sellers/${sellerId}`, {
      method: "POST",
      headers: jsonHeaders(true),
    });
    return res.ok;
  },

  async removeFavoriteSeller(sellerId: number): Promise<boolean> {
    const res = await fetch(`${baseURL}/api/favorites/sellers/${sellerId}`, {
      method: "DELETE",
      headers: jsonHeaders(true),
    });
    return res.ok;
  },

async fetchUserProfile(userId: number): Promise<User> {
  const res = await fetch(`${baseURL}/api/users/${userId}`, {
    headers: jsonHeaders(),
  });

  const data = await handleResponse<UserLike>(
    res,
    "Impossible de charger le profil utilisateur"
  );

  return normalizeUser(data);
},

async fetchListings(params: {
  query?: string;
  gender?: string;
  city?: string;
  minPrice?: number;
  maxPrice?: number;
  categoryId?: number;
  sizes?: string[];
  colors?: string[];
  deliveryAvailable?: boolean;
  limit?: number;
  offset?: number;
} = {}): Promise<Listing[]> {
	
    const queryParams = new URLSearchParams();
    if (params.query) queryParams.set("q", params.query.trim());
    if (params.gender) queryParams.set("gender", params.gender.trim().toLowerCase());
    if (params.city) queryParams.set("city", params.city.trim());
    if (params.minPrice !== undefined) queryParams.set("min_price", String(params.minPrice));
    if (params.maxPrice !== undefined) queryParams.set("max_price", String(params.maxPrice));
    if (params.categoryId !== undefined) queryParams.set("category_id", String(params.categoryId));
    if (params.sizes?.length) queryParams.set("sizes", params.sizes.join(","));
    if (params.colors?.length) queryParams.set("colors", params.colors.join(","));
	if (params.limit !== undefined) queryParams.set("limit", String(params.limit));
	if (params.offset !== undefined) queryParams.set("offset", String(params.offset));

    if (params.deliveryAvailable !== undefined)
      queryParams.set("delivery_available", String(params.deliveryAvailable));

    const url = queryParams.toString()
      ? `${baseURL}/api/listings?${queryParams.toString()}`
      : `${baseURL}/api/listings`;
    const res = await fetch(url, { headers: jsonHeaders() });
    const data = await handleResponse<Listing[] | PaginatedPayload<ListingLike>>(
      res,
      "Erreur lors du chargement des annonces"
    );
    return extractPagination<ListingLike>(data).items.map(normalizeListing);
  },

async fetchMyListings(params?: { limit?: number; offset?: number }): Promise<Listing[]> {
  if (!currentUser) return [];

  return this.fetchUserListings(currentUser.id, { ...params, includeDeleted: true });
},

  async fetchListingDetail(id: number): Promise<Listing> {
    const res = await fetch(`${baseURL}/api/listings/${id}`, {
      headers: jsonHeaders(!!authToken),
    });
    const data = await handleResponse<Listing>(res, "Annonce introuvable");
    return normalizeListing(data);
  },

async fetchUserListings(
  userId: number,
  params?: {
    limit?: number;
    offset?: number;
    includeDeleted?: boolean;
  }
): Promise<Listing[]> {
  const queryParams = new URLSearchParams();

  if (params?.limit !== undefined) {
    queryParams.set("limit", String(params.limit));
  }

  if (params?.offset !== undefined) {
    queryParams.set("offset", String(params.offset));
  }

  if (params?.includeDeleted) {
    queryParams.set("include_deleted", "true");
  }

  const url = queryParams.toString()
    ? `${baseURL}/api/users/${userId}/listings?${queryParams.toString()}`
    : `${baseURL}/api/users/${userId}/listings`;

  const res = await fetch(url, {
    headers: jsonHeaders(),
  });

  const data = await handleResponse<Listing[] | PaginatedPayload<ListingLike>>(
    res,
    "Impossible de charger les annonces"
  );

  return extractPagination<ListingLike>(data).items.map(normalizeListing);
},

  async updateListing(payload: {
    id: number;
    title?: string;
    description?: string;
    price?: number;
    sizes?: string[];
    colors?: string[];
    condition?: string;
    categoryId?: number;
    city?: string;
    deliveryAvailable?: boolean;
    status?: string;
    images?: string[];
  }): Promise<boolean> {
    const res = await fetch(`${baseURL}/api/listings/${payload.id}`, {
      method: "PUT",
      headers: jsonHeaders(true),
      body: JSON.stringify({
        title: payload.title,
        description: payload.description,
        price: payload.price,
        sizes: payload.sizes,
        colors: payload.colors,
        condition: payload.condition,
        category_id: payload.categoryId,
        city: payload.city,
        delivery_available: payload.deliveryAvailable,
        status: payload.status,
        images: payload.images,
      }),
    });
    return res.status === 200;
  },

  async deleteListing(id: number): Promise<boolean> {
    const res = await fetch(`${baseURL}/api/listings/${id}`, {
      method: "DELETE",
      headers: jsonHeaders(true),
    });
    return res.status === 200;
  },

  async deleteListingPermanently(id: number): Promise<boolean> {
    const res = await fetch(`${baseURL}/api/listings/${id}/permanent`, {
      method: "DELETE",
      headers: jsonHeaders(true),
    });
    return res.status === 200;
  },

  async createListing(payload: {
    title: string;
    description: string;
    price: number;
    sizes?: string[];
    colors?: string[];
    condition?: string;
    categoryId?: number;
    city?: string;
    images?: string[];
    deliveryAvailable?: boolean;
  }): Promise<boolean> {
    const res = await fetch(`${baseURL}/api/listings`, {
      method: "POST",
      headers: jsonHeaders(true),
      body: JSON.stringify({
        title: payload.title,
        description: payload.description,
        price: payload.price,
        sizes: payload.sizes ?? [],
        colors: payload.colors ?? [],
        condition: payload.condition,
        category_id: payload.categoryId,
        city: payload.city,
        delivery_available: payload.deliveryAvailable ?? false,
        images: payload.images ?? [],
      }),
    });
    return res.status === 201;
  },

  async fetchCategoryTree(): Promise<Category[]> {
    const res = await fetch(`${baseURL}/api/categories/tree`, { headers: jsonHeaders() });
    return handleResponse<Category[]>(res, "Impossible de charger les catégories");
  },

  async fetchSizesForCategory(categoryId: number): Promise<string[]> {
    const res = await fetch(`${baseURL}/api/sizes?category_id=${categoryId}`, { headers: jsonHeaders() });
    const data = await handleResponse<Array<{ label?: string }>>(res, "Impossible de charger les tailles");
    return data
      .map((item) => item.label?.toString() ?? "")
      .filter((label) => label.trim().length > 0);
  },

  async fetchColors(): Promise<ColorOption[]> {
    const res = await fetch(`${baseURL}/api/colors`, { headers: jsonHeaders() });
    const data = await handleResponse<
      Array<{ id?: number; name?: string; hex_code?: string | null; hex?: string | null }>
    >(res, "Impossible de charger les couleurs");

    return data
      .map((item, idx) => ({
        id: item.id ?? idx,
        name: item.name?.toString() ?? "",
        hex: item.hex_code ?? item.hex ?? null,
      }))
      .filter((item) => item.name.trim().length > 0);
  },

  async uploadImage(file: File): Promise<string | null> {
    const form = new FormData();
    form.append("image", file);
    const res = await fetch(`${baseURL}/api/upload/image`, {
      method: "POST",
      headers: authToken ? { Authorization: `Bearer ${authToken}` } : undefined,
      body: form,
    });
    if (res.status === 201) {
      const data = (await res.json()) as { url?: string };
      return data.url ?? null;
    }
    return null;
  },

  async createOrder(payload: {
    listingId: number;
    quantity: number;
    receptionMode: string;
    color?: string;
    size?: string;
    shippingAddress?: string;
    phone?: string;
    clientNote?: string;
  }): Promise<Record<string, unknown>> {
    const res = await fetch(`${baseURL}/api/orders`, {
      method: "POST",
      headers: jsonHeaders(true),
      body: JSON.stringify({
        listing_id: payload.listingId,
        quantity: payload.quantity,
        reception_mode: payload.receptionMode,
        color: payload.color,
        size: payload.size,
        shipping_address: payload.shippingAddress,
        phone: payload.phone,
        buyer_note: payload.clientNote,
      }),
    });
    return handleResponse<Record<string, unknown>>(res, "Commande impossible");
  },

  async fetchClientOrders(): Promise<Order[]> {
    const res = await fetch(`${baseURL}/api/orders/buyer`, {
      headers: jsonHeaders(true),
    });
    const orders = await handleResponse<OrderLike[] | PaginatedPayload<OrderLike>>(
      res,
      "Impossible de charger vos commandes"
    );
    return extractPagination<OrderLike>(orders).items.map(normalizeOrder);
  },

async fetchSellerOrders(): Promise<Order[]> {
	console.log("TOKEN =", ApiService.token);

  const res = await fetch(`${baseURL}/api/orders/me/seller`, {
    headers: jsonHeaders(true),
  });

  const orders = await handleResponse<OrderLike[] | PaginatedPayload<OrderLike>>(
    res,
    "Impossible de charger vos demandes de commandes"
  );

  return extractPagination<OrderLike>(orders).items.map(normalizeOrder);
},


  async updateSellerOrderStatus(orderId: number, status: string): Promise<Order> {
    const res = await fetch(`${baseURL}/api/orders/${orderId}/status`, {
      method: "PATCH",
      headers: jsonHeaders(true),
      body: JSON.stringify({ status }),
    });
    return handleResponse<Order>(res, "Mise à jour impossible");
  },

  async cancelOrder(orderId: number): Promise<Order> {
    const res = await fetch(`${baseURL}/api/orders/${orderId}/status`, {
      method: "PATCH",
      headers: jsonHeaders(true),
      body: JSON.stringify({ status: "cancelled" }),
    });
    return handleResponse<Order>(res, "Impossible d'annuler la commande");
  },

  async confirmOrderReception(orderId: number): Promise<Order> {
    const res = await fetch(`${baseURL}/api/orders/${orderId}/status`, {
      method: "PATCH",
      headers: jsonHeaders(true),
      body: JSON.stringify({ status: "received" }),
    });
    return handleResponse<Order>(res, "Impossible de confirmer la réception");
  },

  async refuseOrderReception(orderId: number): Promise<Order> {
    const res = await fetch(`${baseURL}/api/orders/${orderId}/status`, {
      method: "PATCH",
      headers: jsonHeaders(true),
      body: JSON.stringify({ status: "reception_refused" }),
    });
    return handleResponse<Order>(res, "Impossible de refuser la réception");
  },

  async fetchSellerReviews(sellerId: number) {
    const res = await fetch(`${baseURL}/api/sellers/${sellerId}/reviews`, {
      headers: jsonHeaders(),
    });

    const reviews = await handleResponse<ReviewLike[] | PaginatedPayload<ReviewLike>>(
      res,
      "Impossible de charger les avis du vendeur"
    );

    return extractPagination<ReviewLike>(reviews).items.map(normalizeReview);
  },

  async fetchClientReviews(clientId: number) {
    const res = await fetch(`${baseURL}/api/clients/${clientId}/reviews`, {
      headers: jsonHeaders(),
    });

    const reviews = await handleResponse<ReviewLike[] | PaginatedPayload<ReviewLike>>(
      res,
      "Impossible de charger les avis du client"
    );

    return extractPagination<ReviewLike>(reviews).items.map(normalizeReview);
  },


  async fetchOrderReviews(orderId: number): Promise<Review[]> {
    const res = await fetch(`${baseURL}/api/reviews/order/${orderId}`, {
      headers: jsonHeaders(true),
    });
    const reviews = await handleResponse<ReviewLike[] | PaginatedPayload<ReviewLike>>(
      res,
      "Impossible de charger les avis de cette commande"
    );
    return extractPagination<ReviewLike>(reviews).items.map(normalizeReview);
  },

  async submitReview(payload: {
  orderId: number;
  rating: number;
  comment?: string;
  targetType: "CLIENT" | "SELLER";
  targetId: number;
}): Promise<Review> {
  const res = await fetch(`${baseURL}/api/reviews`, {
    method: "POST",
    headers: jsonHeaders(true),
    body: JSON.stringify({
      order_id: payload.orderId,
      rating: payload.rating,
      comment: payload.comment,
      targetType: payload.targetType,
      targetId: payload.targetId,
    }),
  });

  const review = await handleResponse<ReviewLike>(
    res,
    "Impossible d'enregistrer votre avis pour cette commande"
  );

  return normalizeReview(review);
},
async fetchUserReviews(
  userId: number,
  options?: { limit?: number; offset?: number }
): Promise<Review[]> {
  const params = new URLSearchParams();

  if (Number.isInteger(options?.limit) && Number(options?.limit) > 0) {
    params.set("limit", String(options?.limit));
  }

  if (Number.isInteger(options?.offset) && Number(options?.offset) >= 0) {
    params.set("offset", String(options?.offset));
  }

  const search = params.toString();
  const res = await fetch(
    `${baseURL}/api/reviews/user/${userId}${search ? `?${search}` : ""}`,
    {
      headers: jsonHeaders(),
    }
  );

  const reviews = await handleResponse<ReviewLike[] | PaginatedPayload<ReviewLike>>(
    res,
    "Impossible de charger les avis de l'utilisateur"
  );

  return extractPagination<ReviewLike>(reviews).items.map(normalizeReview);
},

  async fetchSellerStats(
    period: "day" | "month" | "year" = "month"
  ): Promise<SellerStats> {
    const search = period ? `?period=${period}` : "";

    const res = await fetch(`${baseURL}/api/sellers/me/stats${search}`, {
      headers: jsonHeaders(true),
    });

    const data = await handleResponse<Record<string, unknown>>(
      res,
      "Impossible de charger vos statistiques"
    );

    const normalizeCounts = (raw: Record<string, unknown> | null | undefined) =>
      Object.entries(raw ?? {}).reduce<Record<string, number>>((acc, [key, value]) => {
        const parsed = Number(value);
        if (!Number.isNaN(parsed)) {
          acc[key] = parsed;
        }
        return acc;
      }, {});

    const listingsSource =
      Array.isArray(data.listings) && data.listings.length > 0
        ? data.listings
        : Array.isArray((data as { listings?: { data?: unknown[] } })?.listings?.data)
        ? ((data as { listings: { data: unknown[] } }).listings.data as unknown[])
        : [];

    const listings = listingsSource.map((item) => {
      const listing = normalizeListing(item as ListingLike);
      const totalOrders = Number(
        (item as { total_orders?: number; totalOrders?: number }).total_orders ??
          (item as { totalOrders?: number }).totalOrders ??
          0
      );

      return {
        id: listing.id,
        title: listing.title,
        status: listing.status ?? "active",
        createdAt: listing.createdAt ?? null,
        totalOrders,
        ordersByStatus: normalizeCounts(
          (item as { orders_by_status?: Record<string, unknown> }).orders_by_status ??
            (item as { ordersByStatus?: Record<string, unknown> }).ordersByStatus
        ),
        listing,
      };
    });

    const rawOrders = (data.orders ?? {}) as {
      period?: string;
      buckets?: Array<{ label?: string; counts?: Record<string, unknown> }>;
    };

    const bucketsSource = Array.isArray(rawOrders.buckets)
      ? rawOrders.buckets
      : [];

    const buckets = bucketsSource.map((bucket) => ({
      label: bucket.label ?? "",
      counts: normalizeCounts(bucket.counts),
    }));

    const clients = Array.isArray(data.clients)
      ? data.clients.map((client) => ({
          clientId:
            (client as { client_id?: number | null }).client_id ??
            (client as { clientId?: number | null }).clientId ??
            null,
          name:
            (client as { name?: string }).name ??
            (client as { email?: string }).email ??
            "Client",
          ordersCount: Number(
            (client as { orders_count?: number; ordersCount?: number }).orders_count ??
              (client as { ordersCount?: number }).ordersCount ??
              0
          ),
        }))
      : [];

    const normalizedPeriod =
      rawOrders.period && ["day", "month", "year"].includes(rawOrders.period)
        ? (rawOrders.period as "day" | "month" | "year")
        : period;

    return {
      listings,
      orders: {
        period: normalizedPeriod,
        buckets,
      },
      clients,
    };
  },

};
