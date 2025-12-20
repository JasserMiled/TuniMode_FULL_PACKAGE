import { Review } from "@/src/models/Review";
import {
  API_BASE_URL,
  PaginatedPayload,
  extractPagination,
  ensureCsrfToken,
  handleResponse,
  jsonHeaders,
} from "@/src/services/httpClient";
import {
  ReviewLike,
  normalizeReview,
} from "@/src/services/normalizers";

export const reviewsClient = {
  async fetchSellerReviews(sellerId: number) {
    const res = await fetch(`${API_BASE_URL}/api/sellers/${sellerId}/reviews`, {
      headers: jsonHeaders(),
      credentials: "include",
    });

    const reviews = await handleResponse<ReviewLike[] | PaginatedPayload<ReviewLike>>(
      res,
      "Impossible de charger les avis du vendeur"
    );

    return extractPagination<ReviewLike>(reviews).items.map(normalizeReview);
  },

  async fetchClientReviews(clientId: number) {
    const res = await fetch(`${API_BASE_URL}/api/clients/${clientId}/reviews`, {
      headers: jsonHeaders(),
      credentials: "include",
    });

    const reviews = await handleResponse<ReviewLike[] | PaginatedPayload<ReviewLike>>(
      res,
      "Impossible de charger les avis du client"
    );

    return extractPagination<ReviewLike>(reviews).items.map(normalizeReview);
  },

  async fetchOrderReviews(orderId: number): Promise<Review[]> {
    const res = await fetch(`${API_BASE_URL}/api/reviews/order/${orderId}`, {
      headers: jsonHeaders(true),
      credentials: "include",
    });
    const reviews = await handleResponse<ReviewLike[] | PaginatedPayload<ReviewLike>>(
      res,
      "Impossible de charger les avis de cette commande"
    );
    return extractPagination<ReviewLike>(reviews).items.map(normalizeReview);
  },

  async submitReview(payload: {
    orderId: number;
    rating: number;
    comment?: string;
    targetType: "CLIENT" | "SELLER";
    targetId: number;
  }): Promise<Review> {
    await ensureCsrfToken();
    const res = await fetch(`${API_BASE_URL}/api/reviews`, {
      method: "POST",
      headers: jsonHeaders(true),
      credentials: "include",
      body: JSON.stringify({
        order_id: payload.orderId,
        rating: payload.rating,
        comment: payload.comment,
        targetType: payload.targetType,
        targetId: payload.targetId,
      }),
    });

    const review = await handleResponse<ReviewLike>(
      res,
      "Impossible d'enregistrer votre avis pour cette commande"
    );

    return normalizeReview(review);
  },

  async fetchUserReviews(
    userId: number,
    options?: { limit?: number; offset?: number }
  ): Promise<Review[]> {
    const params = new URLSearchParams();

    if (Number.isInteger(options?.limit) && Number(options?.limit) > 0) {
      params.set("limit", String(options?.limit));
    }

    if (Number.isInteger(options?.offset) && Number(options?.offset) >= 0) {
      params.set("offset", String(options?.offset));
    }

    const search = params.toString();
    const res = await fetch(
      `${API_BASE_URL}/api/reviews/user/${userId}${search ? `?${search}` : ""}`,
      {
        headers: jsonHeaders(),
        credentials: "include",
      }
    );

    const reviews = await handleResponse<ReviewLike[] | PaginatedPayload<ReviewLike>>(
      res,
      "Impossible de charger les avis de l'utilisateur"
    );

    return extractPagination<ReviewLike>(reviews).items.map(normalizeReview);
  },
};
