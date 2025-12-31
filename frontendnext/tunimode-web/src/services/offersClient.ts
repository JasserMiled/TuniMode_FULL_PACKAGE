import { Offer } from "@/src/models/Offer";
import {
  API_BASE_URL,
  apiFetch,
  handleResponse,
} from "@/src/services/httpClient";
import { OfferLike, normalizeOffer } from "@/src/services/normalizers";

export const offersClient = {
  async fetchOffers(): Promise<Offer[]> {
    const res = await apiFetch(`${API_BASE_URL}/api/offers`);
    const offers = await handleResponse<OfferLike[]>(
      res,
      "Impossible de charger les offres"
    );
    return offers.map(normalizeOffer);
  },

  async createOffer(payload: {
    productId: number;
    colorId?: number | null;
    price: number;
    expiresAt?: string | null;
  }): Promise<Offer> {
    const res = await apiFetch(`${API_BASE_URL}/api/offers`, {
      method: "POST",
      json: {
        product_id: payload.productId,
        color_id: payload.colorId ?? null,
        price: payload.price,
        expires_at: payload.expiresAt ?? null,
      },
    });
    return normalizeOffer(
      await handleResponse<OfferLike>(res, "Création de l'offre impossible")
    );
  },

  async counterOffer(offerId: number, price: number): Promise<Offer> {
    const res = await apiFetch(`${API_BASE_URL}/api/offers/${offerId}/counter`, {
      method: "POST",
      json: { price },
    });
    return normalizeOffer(
      await handleResponse<OfferLike>(res, "Contre-offre impossible")
    );
  },

  async acceptOffer(offerId: number): Promise<Offer> {
    const res = await apiFetch(`${API_BASE_URL}/api/offers/${offerId}/accept`, {
      method: "POST",
    });
    return normalizeOffer(
      await handleResponse<OfferLike>(res, "Acceptation impossible")
    );
  },

  async rejectOffer(offerId: number): Promise<Offer> {
    const res = await apiFetch(`${API_BASE_URL}/api/offers/${offerId}/reject`, {
      method: "POST",
    });
    return normalizeOffer(
      await handleResponse<OfferLike>(res, "Refus impossible")
    );
  },

  async confirmOffer(offerId: number): Promise<Record<string, unknown>> {
    const res = await apiFetch(`${API_BASE_URL}/api/offers/${offerId}/confirm`, {
      method: "POST",
    });
    return handleResponse<Record<string, unknown>>(
      res,
      "Confirmation impossible"
    );
  },
};
