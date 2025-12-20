import { Order } from "@/src/models/Order";
import { SellerStats } from "@/src/models/SellerStats";
import {
  API_BASE_URL,
  PaginatedPayload,
  extractPagination,
  ensureCsrfToken,
  handleResponse,
  jsonHeaders,
} from "@/src/services/httpClient";
import {
  ListingLike,
  OrderLike,
  normalizeListing,
  normalizeOrder,
} from "@/src/services/normalizers";

export const ordersClient = {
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
    await ensureCsrfToken();
    const res = await fetch(`${API_BASE_URL}/api/orders`, {
      method: "POST",
      headers: jsonHeaders(true),
      credentials: "include",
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
    const res = await fetch(`${API_BASE_URL}/api/orders/buyer`, {
      headers: jsonHeaders(true),
      credentials: "include",
    });
    const orders = await handleResponse<OrderLike[] | PaginatedPayload<OrderLike>>(
      res,
      "Impossible de charger vos commandes"
    );
    return extractPagination<OrderLike>(orders).items.map(normalizeOrder);
  },

  async fetchSellerOrders(): Promise<Order[]> {
    const res = await fetch(`${API_BASE_URL}/api/orders/me/seller`, {
      headers: jsonHeaders(true),
      credentials: "include",
    });

    const orders = await handleResponse<OrderLike[] | PaginatedPayload<OrderLike>>(
      res,
      "Impossible de charger vos demandes de commandes"
    );

    return extractPagination<OrderLike>(orders).items.map(normalizeOrder);
  },

  async updateSellerOrderStatus(orderId: number, status: string): Promise<Order> {
    await ensureCsrfToken();
    const res = await fetch(`${API_BASE_URL}/api/orders/${orderId}/status`, {
      method: "PATCH",
      headers: jsonHeaders(true),
      credentials: "include",
      body: JSON.stringify({ status }),
    });
    return handleResponse<Order>(res, "Mise à jour impossible");
  },

  async cancelOrder(orderId: number): Promise<Order> {
    await ensureCsrfToken();
    const res = await fetch(`${API_BASE_URL}/api/orders/${orderId}/status`, {
      method: "PATCH",
      headers: jsonHeaders(true),
      credentials: "include",
      body: JSON.stringify({ status: "cancelled" }),
    });
    return handleResponse<Order>(res, "Impossible d'annuler la commande");
  },

  async confirmOrderReception(orderId: number): Promise<Order> {
    await ensureCsrfToken();
    const res = await fetch(`${API_BASE_URL}/api/orders/${orderId}/status`, {
      method: "PATCH",
      headers: jsonHeaders(true),
      credentials: "include",
      body: JSON.stringify({ status: "received" }),
    });
    return handleResponse<Order>(res, "Impossible de confirmer la réception");
  },

  async refuseOrderReception(orderId: number): Promise<Order> {
    await ensureCsrfToken();
    const res = await fetch(`${API_BASE_URL}/api/orders/${orderId}/status`, {
      method: "PATCH",
      headers: jsonHeaders(true),
      credentials: "include",
      body: JSON.stringify({ status: "reception_refused" }),
    });
    return handleResponse<Order>(res, "Impossible de refuser la réception");
  },

  async fetchSellerStats(
    period: "day" | "month" | "year" = "month"
  ): Promise<SellerStats> {
    const search = period ? `?period=${period}` : "";

    const res = await fetch(`${API_BASE_URL}/api/sellers/me/stats${search}`, {
      headers: jsonHeaders(true),
      credentials: "include",
    });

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
