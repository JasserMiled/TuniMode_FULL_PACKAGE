import { Offer } from "@/src/models/Offer";
import OfferCard from "@/src/offers/components/OfferCard";

type Props = {
  offers: Offer[];
  userId?: number;
  isSellerView: boolean;
  ordersByOffer: any[];
  counterValues: Record<number, string>;
  onCounterChange: (id: number, value: string) => void;
  offerStatusLabel: (s: string) => string;
  offerStatusColor: (s: string) => string;
  formatAmount: (n?: number | null) => string;
  refetchOrders: () => Promise<any>;
  refetchOffers: () => Promise<any>;
};

export function OffersList({
  offers,
  userId,
  isSellerView,
  ordersByOffer,
  counterValues,
  onCounterChange,
  offerStatusLabel,
  offerStatusColor,
  formatAmount,
  refetchOrders,
  refetchOffers,
}: Props) {
  return (
    <>
      {offers.map((offer) => (
        <OfferCard
          key={offer.id}
          offer={offer}
          userId={userId}
          isSellerView={isSellerView}
          ordersByOffer={ordersByOffer}
          counterValue={counterValues[offer.id] ?? ""}
          offerStatusLabel={offerStatusLabel}
          offerStatusColor={offerStatusColor}
          formatAmount={formatAmount}
          onRefetchOrders={refetchOrders}
          onRefetchOffers={refetchOffers}
          onCounterChange={onCounterChange}
        />
      ))}
    </>
  );
}
