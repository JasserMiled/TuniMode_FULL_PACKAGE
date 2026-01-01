import { FavoriteCollections } from "@/src/models/Favorite";
import { Category } from "@/src/models/Category";
import { Listing } from "@/src/models/Listing";
import type { Color } from "@/src/models/Color";
import {
  API_BASE_URL,
  apiFetch,
  PaginatedPayload,
  extractPagination,
  handleResponse,
} from "@/src/services/httpClient";
import { ListingLike, UserLike, normalizeListing, normalizeUser } from "@/src/services/normalizers";
export type CityOption = { id: number; name: string };

export const listingsClient = {
  async fetchListings(params: {
    query?: string;
    gender?: string;
    cityId?: number;
    minPrice?: number;
    maxPrice?: number;
    categoryId?: number;
    sizes?: string[];
    colors?: number[];
    deliveryAvailable?: boolean;
    limit?: number;
    offset?: number;
  } = {}): Promise<Listing[]> {
    const queryParams = new URLSearchParams();
    if (params.query) queryParams.set("q", params.query.trim());
    if (params.gender) queryParams.set("gender", params.gender.trim().toLowerCase());
    if (params.cityId !== undefined) queryParams.set("city_id", String(params.cityId));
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
    const res = await apiFetch(url);
    const data = await handleResponse<Listing[] | PaginatedPayload<ListingLike>>(
      res,
      "Erreur lors du chargement des annonces"
    );
    return extractPagination<ListingLike>(data).items.map(normalizeListing);
  },

  async fetchListingDetail(id: number): Promise<Listing> {
    const res = await apiFetch(`${API_BASE_URL}/api/listings/${id}`);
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

    const res = await apiFetch(url);

    const data = await handleResponse<Listing[] | PaginatedPayload<ListingLike>>(
      res,
      "Impossible de charger les annonces"
    );

    return extractPagination<ListingLike>(data).items.map(normalizeListing);
  },

  async fetchMyListings(
    userId: number | null | undefined,
    params?: { limit?: number; offset?: number }
  ): Promise<Listing[]> {
    if (!userId) return [];

    return listingsClient.fetchUserListings(userId, { ...params, includeDeleted: true });
  },

  async updateListing(payload: {
    id: number;
    title?: string;
    description?: string;
    price?: number;
    deliveryPrice?: number;
    sizes?: string[];
    colors?: number[];
    condition?: string;
    categoryId?: number;
    cityId?: number | null;
    deliveryAvailable?: boolean;
    pickupOnSite?: boolean;
    acceptOffers?: boolean;
    status?: string;
    images?: string[];
  }): Promise<boolean> {
    const res = await apiFetch(`${API_BASE_URL}/api/listings/${payload.id}`, {
      method: "PUT",
      json: {
        title: payload.title,
        description: payload.description,
        price: payload.price,
        delivery_price: payload.deliveryPrice,
        sizes: payload.sizes,
        colors: payload.colors,
        condition: payload.condition,
        category_id: payload.categoryId,
        city_id: payload.cityId,
        delivery_available: payload.deliveryAvailable,
        pickup_on_site: payload.pickupOnSite,
        accept_offers: payload.acceptOffers,
        status: payload.status,
        images: payload.images,
      },
    });
    return res.status === 200;
  },

  async deleteListing(id: number): Promise<boolean> {
    const res = await apiFetch(`${API_BASE_URL}/api/listings/${id}`, {
      method: "DELETE",
    });
    return res.status === 200;
  },

  async deleteListingPermanently(id: number): Promise<boolean> {
    const res = await apiFetch(`${API_BASE_URL}/api/listings/${id}/permanent`, {
      method: "DELETE",
    });
    return res.status === 200;
  },

  async createListing(payload: {
    title: string;
    description: string;
    price: number;
    deliveryPrice?: number;
    sizes?: string[];
    colors?: number[];
    condition?: string;
    categoryId?: number;
    cityId?: number | null;
    images?: string[];
    deliveryAvailable?: boolean;
    pickupOnSite?: boolean;
    acceptOffers?: boolean;
  }): Promise<boolean> {
    const res = await apiFetch(`${API_BASE_URL}/api/listings`, {
      method: "POST",
      json: {
        title: payload.title,
        description: payload.description,
        price: payload.price,
        delivery_price: payload.deliveryPrice ?? 0,
        sizes: payload.sizes ?? [],
        colors: payload.colors ?? [],
        condition: payload.condition,
        category_id: payload.categoryId,
        city_id: payload.cityId,
        delivery_available: payload.deliveryAvailable ?? false,
        pickup_on_site: payload.pickupOnSite ?? true,
        accept_offers: payload.acceptOffers ?? true,
        images: payload.images ?? [],
      },
    });
    return res.status === 201;
  },

  async fetchCategoryTree(): Promise<Category[]> {
    const res = await apiFetch(`${API_BASE_URL}/api/categories/tree`);
    return handleResponse<Category[]>(res, "Impossible de charger les catégories");
  },

  async fetchSizesForCategory(categoryId: number): Promise<string[]> {
    const res = await apiFetch(`${API_BASE_URL}/api/sizes?category_id=${categoryId}`);
    const data = await handleResponse<Array<{ label?: string }>>(
      res,
      "Impossible de charger les tailles"
    );
    return data
      .map((item) => item.label?.toString() ?? "")
      .filter((label) => label.trim().length > 0);
  },

  async fetchColors(): Promise<Color[]> {
    const res = await apiFetch(`${API_BASE_URL}/api/colors`);
    const data = await handleResponse<
      Array<{ id?: number; name?: string; hex_code?: string | null; hex?: string | null }>
    >(res, "Impossible de charger les couleurs");

    return data
      .map((item, idx) => ({
        id: item.id ?? idx,
        name: item.name?.toString() ?? "",
        hex_code: item.hex_code ?? item.hex ?? "",
      }))
      .filter((item) => item.name.trim().length > 0);
  },

  async fetchCities(): Promise<CityOption[]> {
    const res = await apiFetch(`${API_BASE_URL}/api/cities`);
    const data = await handleResponse<Array<{ id?: number; name?: string }>>(
      res,
      "Impossible de charger les villes"
    );

    return data
      .map((item, idx) => ({
        id: item.id ?? idx,
        name: item.name?.toString() ?? "",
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

    const res = await apiFetch(url);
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
      listingsTotal: listingsPayload.total,
      sellersTotal: sellersPayload.total,
      listingsPageSize: listingsPayload.pageSize,
      sellersPageSize: sellersPayload.pageSize,
    };
  },

  async addFavoriteListing(listingId: number): Promise<boolean> {
    const res = await apiFetch(`${API_BASE_URL}/api/favorites/listings/${listingId}`, {
      method: "POST",
    });
    return res.ok;
  },

  async removeFavoriteListing(listingId: number): Promise<boolean> {
    const res = await apiFetch(`${API_BASE_URL}/api/favorites/listings/${listingId}`, {
      method: "DELETE",
    });
    return res.ok;
  },

  async addFavoriteSeller(sellerId: number): Promise<boolean> {
    const res = await apiFetch(`${API_BASE_URL}/api/favorites/sellers/${sellerId}`, {
      method: "POST",
    });
    return res.ok;
  },

  async removeFavoriteSeller(sellerId: number): Promise<boolean> {
    const res = await apiFetch(`${API_BASE_URL}/api/favorites/sellers/${sellerId}`, {
      method: "DELETE",
    });
    return res.ok;
  },
};
