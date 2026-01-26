import { Listing } from "@/src/models/Listing";
import { Order } from "@/src/models/Order";
import { formatOrderDate } from "@/src/utils/formatters";
import { sanitizeText } from "@/src/utils/sanitize";
import { toOrderItems } from "./orderItems";

type OrderDetailPresentationInput = {
  order: Order | null;
  listing: Listing | null;
};

export const getOrderDetailPresentation = ({
  order,
  listing,
}: OrderDetailPresentationInput) => {
  const orderItems = toOrderItems(order);
  const hasMultipleItems = orderItems.length > 1;
  const primaryItem = orderItems[0];
  const itemsTotalQuantity = orderItems.reduce(
    (total, item) => total + Number(item.quantity ?? 0),
    0
  );
  const displayOrderReference = order?.sellerOrderReference ?? order?.orderReference;
  const safeOrderReference = sanitizeText(displayOrderReference);
  const safeListingReference = sanitizeText(
    primaryItem?.listingReferenceCode ?? listing?.referenceCode ?? order?.listingReferenceCode
  );
  const sellerUserId = listing?.userId ?? order?.sellerId ?? null;
  const sellerName = listing?.sellerName ?? order?.sellerName ?? undefined;
  const safeSellerName = sanitizeText(sellerName);
  const safeOrderColor = !hasMultipleItems
    ? order?.color ?? primaryItem?.color ?? null
    : null;
  const safeOrderSize = !hasMultipleItems
    ? sanitizeText(order?.size ?? primaryItem?.size)
    : null;
  const isOfferOrder = order?.orderType === "OFFER_ORDER";
  const referenceTotal = order?.defaultTotalAmount ?? order?.totalAmount ?? 0;
  const proposedTotal = order?.proposedTotalAmount ?? order?.totalAmount ?? 0;
  const formattedOrderDate = order?.createdAt ? formatOrderDate(order.createdAt) : null;
  const sellerReviewsCount = listing?.sellerReviewsCount ?? 0;

  return {
    orderItems,
    hasMultipleItems,
    primaryItem,
    itemsTotalQuantity,
    displayOrderReference,
    safeOrderReference,
    safeListingReference,
    sellerUserId,
    sellerName,
    safeSellerName,
    safeOrderColor,
    safeOrderSize,
    isOfferOrder,
    referenceTotal,
    proposedTotal,
    formattedOrderDate,
    sellerReviewsCount,
  };
};
