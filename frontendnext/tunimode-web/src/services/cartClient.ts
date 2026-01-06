import { CartItem } from "@/src/models/CartItem";
import type { Color } from "@/src/models/Color";
import { API_BASE_URL, apiFetch, handleResponse } from "@/src/services/httpClient";
import { normalizeListing } from "@/src/services/normalizers";

/* ================= BACKEND TYPES ================= */

type CartItemLike = {
  id: number;
  user_id: number;
  variant_id: number;
  product_id: number;
  seller_id: number;
  quantity: number;
  price: number;
  created_at: string;
  updated_at: string;
  variant?: {
    id: number;
    sku?: string | null;
    color?: Color | string | null;
    size?: string | null;
  };
  product: {
    id: number;
    title: string;
    reference_code: string | null;
    price: number;
    status: string;
    image_url: string | null;
    delivery_available?: boolean;
    pickup_on_site?: boolean;
    accept_offers?: boolean; // ✅ AJOUT
    seller_name?: string | null;
    shipping_price?: number | null;
    free_shipping_threshold?: number | null;
    payment_in_person?: boolean | null;
    payment_online?: boolean | null;
  };
};

type CartResponse = {
  items: CartItemLike[];
};

type CheckoutClassicResponseRaw = {
  orders: Record<string, unknown>[];
  items: CartItemLike[];
};

type CheckoutOfferResponseRaw = {
  offer: Record<string, unknown>;
  items: CartItemLike[];
};

/* ================= FRONTEND TYPES ================= */

type CheckoutClassicResponse = {
  orders: Record<string, unknown>[];
  items: CartItem[];
};

type CheckoutClassicPayload = {
  variantIds: number[];
  deliveryModes?: Record<number, "retrait" | "livraison" | "">;
  deliveryAddresses?: Record<number, string>;
  deliveryPhones?: Record<number, string>;
  paymentModes?: Record<number, "main_propre" | "en_ligne">;
};

type CheckoutOfferResponse = {
  offer: Record<string, unknown>;
  items: CartItem[];
};

/* ================= NORMALIZATION ================= */

const normalizeCartItem = (item: CartItemLike): CartItem => ({
  id: item.id,
  userId: item.user_id,
  variantId: item.variant_id,
  productId: item.product_id,
  sellerId: item.seller_id,
  quantity: item.quantity,
  price: Number(item.price),
  createdAt: item.created_at,
  updatedAt: item.updated_at,
  variant: item.variant
    ? {
        id: item.variant.id,
        sku: item.variant.sku ?? null,
        color: (item.variant.color as Color | null) ?? null,
        size: item.variant.size ?? null,
      }
    : undefined,
  product: normalizeListing({
    id: item.product.id,
    title: item.product.title,
    referenceCode: item.product.reference_code ?? null,
    price: Number(item.product.price),
     status: item.product.status || "active",
    image_url: item.product.image_url,
    delivery_available: item.product.delivery_available ?? false,
    pickup_on_site: item.product.pickup_on_site ?? false,
    accept_offers: item.product.accept_offers, // 🔥 TRANSMIS
    seller_name: item.product.seller_name ?? null,
    shipping_price: item.product.shipping_price ?? null,
    free_shipping_threshold: item.product.free_shipping_threshold ?? null,
    payment_in_person: item.product.payment_in_person ?? null,
    payment_online: item.product.payment_online ?? null,
  }),
});

const normalizeCartPayload = (items?: CartItemLike[]): CartItem[] =>
  (items ?? []).map(normalizeCartItem);

/* ================= CLIENT ================= */

export const cartClient = {
  async fetchCart(): Promise<CartItem[]> {
    const res = await apiFetch(`${API_BASE_URL}/api/cart`);
    const payload = await handleResponse<CartResponse>(
      res,
      "Impossible de charger le panier"
    );
    return normalizeCartPayload(payload.items);
  },

  async addToCart(payload: {
    variantId: number;
    quantity?: number;
  }): Promise<CartItem[]> {
    const res = await apiFetch(`${API_BASE_URL}/api/cart/add`, {
      method: "POST",
      json: {
        variantId: payload.variantId,
        quantity: payload.quantity ?? 1,
      },
    });

    if (!res.ok) {
      let message = "Impossible d'ajouter au panier";
      try {
        const data = (await res.json()) as Record<string, unknown>;
        message = (data.message as string) ?? message;
      } catch {}
      const error = new Error(message) as Error & { status?: number };
      error.status = res.status;
      throw error;
    }

    const data = (await res.json()) as CartResponse;
    return normalizeCartPayload(data.items);
  },

  async removeFromCart(variantId: number): Promise<CartItem[]> {
    const res = await apiFetch(`${API_BASE_URL}/api/cart/remove`, {
      method: "DELETE",
      json: { variant_id: variantId },
    });
    const data = await handleResponse<CartResponse>(
      res,
      "Impossible de supprimer l'article"
    );
    return normalizeCartPayload(data.items);
  },

  async syncCart(
    items: Array<{ variantId: number; quantity: number }>
  ): Promise<CartItem[]> {
    const res = await apiFetch(`${API_BASE_URL}/api/cart/sync`, {
      method: "POST",
      json: {
        items: items.map((i) => ({
          variant_id: i.variantId,
          quantity: i.quantity,
        })),
      },
    });
    const data = await handleResponse<CartResponse>(
      res,
      "Impossible de synchroniser le panier"
    );
    return normalizeCartPayload(data.items);
  },

  async checkoutClassic(
    payload: CheckoutClassicPayload
  ): Promise<CheckoutClassicResponse> {
    const res = await apiFetch(
      `${API_BASE_URL}/api/cart/checkout/classic`,
      {
        method: "POST",
        json: {
          variant_ids: payload.variantIds,
          delivery_modes: payload.deliveryModes,
          delivery_addresses: payload.deliveryAddresses,
          delivery_phones: payload.deliveryPhones,
          payment_modes: payload.paymentModes,
        },
      }
    );

    const response = await handleResponse<CheckoutClassicResponseRaw>(
      res,
      "Impossible de valider la commande"
    );

    return {
      ...response,
      items: normalizeCartPayload(response.items),
    };
  },

  async checkoutOffer(payload: {
    variantId: number;
    offeredPrice: number;
  }): Promise<CheckoutOfferResponse> {
    const res = await apiFetch(
      `${API_BASE_URL}/api/cart/checkout/offer`,
      {
        method: "POST",
        json: {
          variant_id: payload.variantId,
          offered_price: payload.offeredPrice,
        },
      }
    );

    const result = await handleResponse<CheckoutOfferResponseRaw>(
      res,
      "Impossible d'envoyer l'offre"
    );

    return {
      ...result,
      items: normalizeCartPayload(result.items),
    };
  },
};
