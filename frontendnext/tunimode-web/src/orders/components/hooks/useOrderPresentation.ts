import type { Order } from "@/src/models/Order";
import { sanitizeText } from "@/src/utils/sanitize";

export function useOrderPresentation(order: Order) {
  const safeListingTitle = sanitizeText(order.listingTitle);
  const safeClientName = sanitizeText(order.clientName);
  const safeSellerName = sanitizeText(order.sellerName);

  const isOfferOrder = order.orderType === "OFFER_ORDER";
  const referenceTotal = order.defaultTotalAmount ?? order.totalAmount;
  const proposedTotal = order.proposedTotalAmount ?? order.totalAmount;

  return {
    safeListingTitle,
    safeClientName,
    safeSellerName,
    isOfferOrder,
    referenceTotal,
    proposedTotal,
  };
}
