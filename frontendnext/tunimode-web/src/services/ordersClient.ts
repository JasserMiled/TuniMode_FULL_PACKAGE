import { Order } from "@/src/models/Order";
import { SellerStats } from "@/src/models/SellerStats";
import {
  API_BASE_URL,
  apiFetch,
  PaginatedPayload,
  extractPagination,
  handleResponse,
} from "@/src/services/httpClient";
import {
  ListingLike,
  OrderLike,
  normalizeListing,
  normalizeOrder,
} from "@/src/services/normalizers";

export const ordersClient = {
  async createOrder(payload: {
    variantId: number;
    quantity: number;
    receptionMode: string;
    paymentMode: "main_propre" | "en_ligne";
    shippingAddress?: string;
    phone?: string;
    clientNote?: string;
    orderType?: string;
    proposedTotalAmount?: number;
  }): Promise<Record<string, unknown>> {
    const res = await apiFetch(`${API_BASE_URL}/api/orders`, {
      method: "POST",
      json: {
        variant_id: payload.variantId,
        quantity: payload.quantity,
        reception_mode: payload.receptionMode,
        payment_mode: payload.paymentMode,
        shipping_address: payload.shippingAddress,
        phone: payload.phone,
        buyer_note: payload.clientNote,
        order_type: payload.orderType,
        proposed_total_amount: payload.proposedTotalAmount,
      },
    });
    return handleResponse<Record<string, unknown>>(res, "Commande impossible");
  },

  async fetchClientOrders(): Promise<Order[]> {
    const res = await apiFetch(`${API_BASE_URL}/api/orders/buyer`);
    const orders = await handleResponse<OrderLike[] | PaginatedPayload<OrderLike>>(
      res,
      "Impossible de charger vos commandes"
    );
    return extractPagination<OrderLike>(orders).items.map(normalizeOrder);
  },

  async fetchSellerOrders(): Promise<Order[]> {
    const res = await apiFetch(`${API_BASE_URL}/api/orders/me/seller`);

    const orders = await handleResponse<OrderLike[] | PaginatedPayload<OrderLike>>(
      res,
      "Impossible de charger vos demandes de commandes"
    );

    return extractPagination<OrderLike>(orders).items.map(normalizeOrder);
  },

  async fetchOrderById(orderId: number): Promise<Order> {
    const res = await apiFetch(`${API_BASE_URL}/api/orders/${orderId}`);
    const order = await handleResponse<OrderLike>(
      res,
      "Impossible de charger la commande"
    );
    return normalizeOrder(order);
  },

  async updateSellerOrderStatus(orderId: number, status: string): Promise<Order> {
    const res = await apiFetch(`${API_BASE_URL}/api/orders/${orderId}/status`, {
      method: "PATCH",
      json: { status },
    });
    return handleResponse<Order>(res, "Mise à jour impossible");
  },

  async cancelOrder(orderId: number): Promise<Order> {
    const res = await apiFetch(`${API_BASE_URL}/api/orders/${orderId}/status`, {
      method: "PATCH",
      json: { status: "cancelled" },
    });
    return handleResponse<Order>(res, "Impossible d'annuler la commande");
  },

  async confirmOrderReception(orderId: number): Promise<Order> {
    const res = await apiFetch(`${API_BASE_URL}/api/orders/${orderId}/status`, {
      method: "PATCH",
      json: { status: "received" },
    });
    return handleResponse<Order>(res, "Impossible de confirmer la réception");
  },

  async returnOrder(orderId: number): Promise<Order> {
    const res = await apiFetch(`${API_BASE_URL}/api/orders/${orderId}/status`, {
      method: "PATCH",
      json: { status: "returned" },
    });
    return handleResponse<Order>(res, "Impossible de retourner la commande");
  },

  async fetchSellerStats(
    period: "day" | "month" | "year" | "all" = "month"
  ): Promise<SellerStats> {
    const search = period ? `?period=${period}` : "";

    const res = await apiFetch(`${API_BASE_URL}/api/sellers/me/stats${search}`);

    const data = await handleResponse<Record<string, unknown>>(
      res,
      "Impossible de charger vos statistiques"
    );

    const normalizeCounts = (raw: Record<string, unknown> | null | undefined) =>
      Object.entries(raw ?? {}).reduce<Record<string, number>>(
        (acc, [key, value]) => {
          const parsed = Number(value);
          if (!Number.isNaN(parsed)) {
            acc[key] = parsed;
          }
          return acc;
        },
        {}
      );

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
      const favoritesCount = Number(
        (item as { favorites_count?: number; favoritesCount?: number }).favorites_count ??
          (item as { favoritesCount?: number }).favoritesCount ??
          0
      );

      return {
        id: listing.id,
        title: listing.title,
        status: listing.status ?? "active",
        createdAt: listing.createdAt ?? null,
        totalOrders,
        favoritesCount,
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
      rawOrders.period && ["day", "month", "year", "all"].includes(rawOrders.period)
        ? (rawOrders.period as "day" | "month" | "year" | "all")
        : period;

    const rawRevenues = (data.revenues ?? {}) as {
      period?: string;
      total?: number | string;
      confirmed_gross?: number | string;
      confirmed_net?: number | string;
      confirmedGross?: number | string;
      confirmedNet?: number | string;
      buckets?: Array<{ label?: string; total?: number | string }>;
      by_listing?: Array<{
        listing_id?: number | null;
        title?: string;
        total?: number | string;
      }>;
      byListing?: Array<{
        listingId?: number | null;
        title?: string;
        total?: number | string;
      }>;
    };

    const revenueBuckets = Array.isArray(rawRevenues.buckets)
      ? rawRevenues.buckets.map((bucket) => ({
          label: bucket.label ?? "",
          total: Number(bucket.total) || 0,
        }))
      : [];

    const revenueByListingSource = Array.isArray(rawRevenues.by_listing)
      ? rawRevenues.by_listing
      : Array.isArray(rawRevenues.byListing)
      ? rawRevenues.byListing
      : [];

    const revenueByListing = revenueByListingSource.map((item) => ({
      listingId:
        (item as { listing_id?: number | null }).listing_id ??
        (item as { listingId?: number | null }).listingId ??
        null,
      title: (item as { title?: string }).title ?? "Article",
      total: Number((item as { total?: number | string }).total) || 0,
    }));

    const normalizedRevenuePeriod =
      rawRevenues.period && ["day", "month", "year", "all"].includes(rawRevenues.period)
        ? (rawRevenues.period as "day" | "month" | "year" | "all")
        : normalizedPeriod;

    return {
      listings,
      orders: {
        period: normalizedPeriod,
        buckets,
      },
      revenues: {
        period: normalizedRevenuePeriod,
        total: Number(rawRevenues.total) || 0,
        confirmedGross:
          Number(rawRevenues.confirmed_gross ?? rawRevenues.confirmedGross) || 0,
        confirmedNet:
          Number(rawRevenues.confirmed_net ?? rawRevenues.confirmedNet) || 0,
        buckets: revenueBuckets,
        byListing: revenueByListing,
      },
      clients,
    };
  },
};
