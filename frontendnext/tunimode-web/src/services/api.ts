export {
  API_BASE_URL,
  clearAuthContext,
  extractPagination,
  getAuthToken,
  getCurrentUser,
  handleResponse,
  jsonHeaders,
  setAuthContext,
} from "@/src/services/httpClient";

export {
  normalizeImageUrl,
  resolveImageUrl,
  normalizeListing,
  normalizeOrder,
  normalizeReview,
  normalizeUser,
  extractListingImage,
} from "@/src/services/normalizers";

export { authClient } from "@/src/services/authClient";
export {
  listingsClient,
  type ColorOption,
} from "@/src/services/listingsClient";
export { ordersClient } from "@/src/services/ordersClient";
export { reviewsClient } from "@/src/services/reviewsClient";
