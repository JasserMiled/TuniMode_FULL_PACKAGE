import { FavoriteCollections } from "@/src/models/Favorite";
import { Category } from "@/src/models/Category";
import { Listing } from "@/src/models/Listing";
import {
  API_BASE_URL,
  PaginatedPayload,
  extractPagination,
  ensureCsrfToken,
  getCurrentUser,
  handleResponse,
  jsonHeaders,
} from "@/src/services/httpClient";
import {
  ColorOption,
  ListingLike,
  UserLike,
  normalizeListing,
  normalizeUser,
} from "@/src/services/normalizers";

export const listingsClient = {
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
      ? `${API_BASE_URL}/api/listings?${queryParams.toString()}`
      : `${API_BASE_URL}/api/listings`;
    const res = await fetch(url, { headers: jsonHeaders(), credentials: "include" });
    const data = await handleResponse<Listing[] | PaginatedPayload<ListingLike>>(
      res,
      "Erreur lors du chargement des annonces"
    );
    return extractPagination<ListingLike>(data).items.map(normalizeListing);
  },

  async fetchListingDetail(id: number): Promise<Listing> {
    const res = await fetch(`${API_BASE_URL}/api/listings/${id}`, {
      headers: jsonHeaders(),
      credentials: "include",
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
      ? `${API_BASE_URL}/api/users/${userId}/listings?${queryParams.toString()}`
      : `${API_BASE_URL}/api/users/${userId}/listings`;

    const res = await fetch(url, {
      headers: jsonHeaders(),
      credentials: "include",
    });

    const data = await handleResponse<Listing[] | PaginatedPayload<ListingLike>>(
      res,
      "Impossible de charger les annonces"
    );

    return extractPagination<ListingLike>(data).items.map(normalizeListing);
  },

  async fetchMyListings(params?: { limit?: number; offset?: number }): Promise<Listing[]> {
    const user = getCurrentUser();
    if (!user) return [];

    return listingsClient.fetchUserListings(user.id, { ...params, includeDeleted: true });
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
    await ensureCsrfToken();
    const res = await fetch(`${API_BASE_URL}/api/listings/${payload.id}`, {
      method: "PUT",
      headers: jsonHeaders(true),
      credentials: "include",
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
    await ensureCsrfToken();
    const res = await fetch(`${API_BASE_URL}/api/listings/${id}`, {
      method: "DELETE",
      headers: jsonHeaders(true),
      credentials: "include",
    });
    return res.status === 200;
  },

  async deleteListingPermanently(id: number): Promise<boolean> {
    await ensureCsrfToken();
    const res = await fetch(`${API_BASE_URL}/api/listings/${id}/permanent`, {
      method: "DELETE",
      headers: jsonHeaders(true),
      credentials: "include",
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
    await ensureCsrfToken();
    const res = await fetch(`${API_BASE_URL}/api/listings`, {
      method: "POST",
      headers: jsonHeaders(true),
      credentials: "include",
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
    const res = await fetch(`${API_BASE_URL}/api/categories/tree`, {
      headers: jsonHeaders(),
      credentials: "include",
    });
    return handleResponse<Category[]>(res, "Impossible de charger les catégories");
  },

  async fetchSizesForCategory(categoryId: number): Promise<string[]> {
    const res = await fetch(`${API_BASE_URL}/api/sizes?category_id=${categoryId}`, {
      headers: jsonHeaders(),
      credentials: "include",
    });
    const data = await handleResponse<Array<{ label?: string }>>(
      res,
      "Impossible de charger les tailles"
    );
    return data
      .map((item) => item.label?.toString() ?? "")
      .filter((label) => label.trim().length > 0);
  },

  async fetchColors(): Promise<ColorOption[]> {
    const res = await fetch(`${API_BASE_URL}/api/colors`, {
      headers: jsonHeaders(),
      credentials: "include",
    });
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

  async fetchFavorites(params?: { limit?: number; offset?: number }): Promise<FavoriteCollections> {
    const queryParams = new URLSearchParams();

    if (params?.limit !== undefined) {
      queryParams.set("limit", String(params.limit));
    }

    if (params?.offset !== undefined) {
      queryParams.set("offset", String(params.offset));
    }

    const url = queryParams.toString()
      ? `${API_BASE_URL}/api/favorites/me?${queryParams.toString()}`
      : `${API_BASE_URL}/api/favorites/me`;

    const res = await fetch(url, {
      headers: jsonHeaders(true),
      credentials: "include",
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
    await ensureCsrfToken();
    const res = await fetch(`${API_BASE_URL}/api/favorites/listings/${listingId}`, {
      method: "POST",
      headers: jsonHeaders(true),
      credentials: "include",
    });
    return res.ok;
  },

  async removeFavoriteListing(listingId: number): Promise<boolean> {
    await ensureCsrfToken();
    const res = await fetch(`${API_BASE_URL}/api/favorites/listings/${listingId}`, {
      method: "DELETE",
      headers: jsonHeaders(true),
      credentials: "include",
    });
    return res.ok;
  },

  async addFavoriteSeller(sellerId: number): Promise<boolean> {
    await ensureCsrfToken();
    const res = await fetch(`${API_BASE_URL}/api/favorites/sellers/${sellerId}`, {
      method: "POST",
      headers: jsonHeaders(true),
      credentials: "include",
    });
    return res.ok;
  },

  async removeFavoriteSeller(sellerId: number): Promise<boolean> {
    await ensureCsrfToken();
    const res = await fetch(`${API_BASE_URL}/api/favorites/sellers/${sellerId}`, {
      method: "DELETE",
      headers: jsonHeaders(true),
      credentials: "include",
    });
    return res.ok;
  },
};
