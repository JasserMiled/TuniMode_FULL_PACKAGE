import { CartItem } from "@/src/models/CartItem";
import { API_BASE_URL, apiFetch, handleResponse } from "@/src/services/httpClient";
import { normalizeListing } from "@/src/services/normalizers";

/* ================= BACKEND TYPES ================= */

type CartItemLike = {
  id: number;
  user_id: number;
  product_id: number;
  seller_id: number;
  quantity: number;
  price: number;
  created_at: string;
  updated_at: string;
  product: {
    id: number;
    title: string;
    reference_code: string | null;
    price: number;
    status: string;
    image_url: string | null;
    accept_offers?: boolean; // ✅ AJOUT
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

type CheckoutOfferResponse = {
  offer: Record<string, unknown>;
  items: CartItem[];
};

/* ================= NORMALIZATION ================= */

const normalizeCartItem = (item: CartItemLike): CartItem => ({
  id: item.id,
  userId: item.user_id,
  productId: item.product_id,
  sellerId: item.seller_id,
  quantity: item.quantity,
  price: Number(item.price),
  createdAt: item.created_at,
  updatedAt: item.updated_at,
  product: normalizeListing({
    id: item.product.id,
    title: item.product.title,
    referenceCode: item.product.reference_code,
    price: Number(item.product.price),
    status: item.product.status,
    image_url: item.product.image_url,
    accept_offers: item.product.accept_offers, // 🔥 TRANSMIS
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
    productId: number;
    sellerId: number;
    price: number;
    quantity?: number;
  }): Promise<CartItem[]> {
    const res = await apiFetch(`${API_BASE_URL}/api/cart/add`, {
      method: "POST",
      json: {
        productId: payload.productId,
        sellerId: payload.sellerId,
        price: payload.price,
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

  async removeFromCart(productId: number): Promise<CartItem[]> {
    const res = await apiFetch(`${API_BASE_URL}/api/cart/remove`, {
      method: "DELETE",
      json: { product_id: productId },
    });
    const data = await handleResponse<CartResponse>(
      res,
      "Impossible de supprimer l'article"
    );
    return normalizeCartPayload(data.items);
  },

  async syncCart(
    items: Array<{ productId: number; quantity: number }>
  ): Promise<CartItem[]> {
    const res = await apiFetch(`${API_BASE_URL}/api/cart/sync`, {
      method: "POST",
      json: {
        items: items.map((i) => ({
          product_id: i.productId,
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
    productIds: number[]
  ): Promise<CheckoutClassicResponse> {
    const res = await apiFetch(
      `${API_BASE_URL}/api/cart/checkout/classic`,
      {
        method: "POST",
        json: { product_ids: productIds },
      }
    );

    const payload = await handleResponse<CheckoutClassicResponseRaw>(
      res,
      "Impossible de valider la commande"
    );

    return {
      ...payload,
      items: normalizeCartPayload(payload.items),
    };
  },

  async checkoutOffer(payload: {
    productId: number;
    offeredPrice: number;
  }): Promise<CheckoutOfferResponse> {
    const res = await apiFetch(
      `${API_BASE_URL}/api/cart/checkout/offer`,
      {
        method: "POST",
        json: {
          product_id: payload.productId,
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
