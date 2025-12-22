import { API_BASE_URL, apiFetch, handleResponse } from "@/src/services/httpClient";

export const messagesClient = {
  async sendOffer(payload: {
    listingId: number;
    quantity: number;
    amount: number;
    note?: string;
  }) {
    const res = await apiFetch(`${API_BASE_URL}/api/messages/offer`, {
      method: "POST",
      json: {
        listing_id: payload.listingId,
        quantity: payload.quantity,
        amount: payload.amount,
        note: payload.note,
      },
    });

    return handleResponse<Record<string, unknown>>(res, "Impossible d'envoyer l'offre");
  },
};
