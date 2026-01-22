import { queryKeys } from "@/src/services/queryKeys";
import { authClient } from "@/src/services/authClient";
import { listingsClient } from "@/src/services/listingsClient";
import { ordersClient } from "@/src/services/ordersClient";
import { commissionsClient } from "@/src/services/commissionsClient";
import { offersClient } from "@/src/services/offersClient";
import { reviewsClient } from "@/src/services/reviewsClient";

export const listingsQueryOptions = (params: Parameters<typeof listingsClient.fetchListings>[0]) => ({
  queryKey: queryKeys.listings(params),
  queryFn: () => listingsClient.fetchListings(params),
});

export const listingDetailQueryOptions = (listingId: number | null | undefined) => ({
  queryKey: queryKeys.listing(listingId),
  enabled: Boolean(listingId),
  queryFn: () => listingsClient.fetchListingDetail(listingId as number),
});

export const categoryTreeQueryOptions = {
  queryKey: queryKeys.categoryTree,
  queryFn: () => listingsClient.fetchCategoryTree(),
};

export const favoritesQueryOptions = (params?: Parameters<typeof listingsClient.fetchFavorites>[0]) => ({
  queryKey: queryKeys.favorites(params),
  queryFn: () => listingsClient.fetchFavorites(params),
});

export const sellerOrdersQueryOptions = {
  queryKey: queryKeys.orders.seller(),
  queryFn: () => ordersClient.fetchSellerOrders(),
};

export const clientOrdersQueryOptions = {
  queryKey: queryKeys.orders.client(),
  queryFn: () => ordersClient.fetchClientOrders(),
};

export const orderDetailQueryOptions = (orderId: number | null | undefined) => ({
  queryKey: queryKeys.orders.detail(orderId),
  enabled: Boolean(orderId),
  queryFn: () => ordersClient.fetchOrderById(orderId as number),
});

export const offersQueryOptions = {
  queryKey: queryKeys.offers(),
  queryFn: () => offersClient.fetchOffers(),
};

export const sellerStatsQueryOptions = (
  period: "day" | "month" | "year" | "all"
) => ({
  queryKey: queryKeys.sellerStats(period),
  queryFn: () => ordersClient.fetchSellerStats(period),
});

export const sellerCommissionsQueryOptions = {
  queryKey: queryKeys.sellerCommissions(),
  queryFn: () => commissionsClient.fetchSellerCommissions(),
};

export const userProfileQueryOptions = (userId: number | null | undefined) => ({
  queryKey: queryKeys.userProfile(userId),
  enabled: Boolean(userId),
  queryFn: () => authClient.fetchUserProfile(userId as number),
});

export const userListingsQueryOptions = (
  userId: number | null | undefined,
  params?: Parameters<typeof listingsClient.fetchUserListings>[1]
) => ({
  queryKey: queryKeys.userListings(userId, params),
  enabled: Boolean(userId),
  queryFn: () => listingsClient.fetchUserListings(userId as number, params),
});

export const orderReviewsQueryOptions = (
  sellerOrderId: number | null | undefined
) => ({
  queryKey: queryKeys.orderReviews(sellerOrderId),
  enabled: Boolean(sellerOrderId),
  queryFn: () => reviewsClient.fetchOrderReviews(sellerOrderId as number),
});

export const userReviewsQueryOptions = (
  userId: number | null | undefined,
  params?: Parameters<typeof reviewsClient.fetchUserReviews>[1]
) => ({
  queryKey: queryKeys.userReviews(userId, params),
  enabled: Boolean(userId),
  queryFn: () => reviewsClient.fetchUserReviews(userId as number, params),
});
