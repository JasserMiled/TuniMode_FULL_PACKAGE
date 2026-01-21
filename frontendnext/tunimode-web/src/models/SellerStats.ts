import { Listing } from "./Listing";

export type ListingStats = {
  id: number;
  title: string;
  status: string;
  createdAt: string | null;
  totalOrders: number;
  favoritesCount: number;
  ordersByStatus: Record<string, number>;
  listing: Listing;
};

export type OrdersStatsBucket = {
  label: string;
  counts: Record<string, number>;
};

export type RevenueBucket = {
  label: string;
  total: number;
};

export type RevenueByListing = {
  listingId: number | null;
  title: string;
  total: number;
};

export type SellerClientStat = {
  clientId: number | null;
  name: string;
  ordersCount: number;
};

export type SellerStats = {
  listings: ListingStats[];
  orders: {
    period: "day" | "month" | "year" | "all";
    buckets: OrdersStatsBucket[];
  };
  revenues: {
    period: "day" | "month" | "year" | "all";
    total: number;
    confirmedGross: number;
    confirmedNet: number;
    buckets: RevenueBucket[];
    byListing: RevenueByListing[];
  };
  clients: SellerClientStat[];
};
