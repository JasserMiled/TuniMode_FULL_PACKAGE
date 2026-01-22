export const queryKeys = {
  listings: (params?: unknown) => ["listings", params] as const,
  listing: (id: number | null | undefined) => ["listing", id] as const,
  listingFavorites: (listingId: number | null | undefined) =>
    ["favorites", "listing", listingId] as const,
  categoryTree: ["categories", "tree"] as const,
  favorites: (params?: unknown) => ["favorites", params] as const,
  orders: {
    seller: () => ["orders", "seller"] as const,
    client: () => ["orders", "client"] as const,
    detail: (id: number | null | undefined) => ["orders", "detail", id] as const,
  },
  offers: () => ["offers"] as const,
  sellerStats: (period: string) => ["seller-stats", period] as const,
  sellerCommissions: () => ["seller-commissions"] as const,
  userProfile: (id: number | null | undefined) => ["user-profile", id] as const,
  userListings: (id: number | null | undefined, params?: unknown) =>
    ["user-listings", id, params] as const,
  orderReviews: (sellerOrderId: number | null | undefined) =>
    ["order-reviews", sellerOrderId] as const,
  userReviews: (userId: number | null | undefined, params?: unknown) =>
    ["user-reviews", userId, params] as const,
};
