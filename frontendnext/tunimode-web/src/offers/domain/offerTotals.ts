import type { Offer } from "@/src/models/Offer";
import type { Order } from "@/src/models/Order";

export const getOfferTotals = (
  offer: Offer | null,
  orderForOffer: Order | null
): {
  referenceTotal: number;
  proposedTotal: number;
  totalFinal: number;
} => {
  const referenceTotal =
    orderForOffer?.defaultTotalAmount ??
    offer?.defaultPrice ??
    offer?.product.price ??
    0;
  const proposedTotal = orderForOffer?.proposedTotalAmount ?? offer?.lastPrice ?? 0;
  const totalFinal = orderForOffer?.totalAmount ?? offer?.lastPrice ?? 0;

  return { referenceTotal, proposedTotal, totalFinal };
};
