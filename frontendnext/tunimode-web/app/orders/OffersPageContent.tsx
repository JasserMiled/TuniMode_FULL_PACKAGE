"use client";

import { useMemo, useState } from "react";
import OfferCard from "@/src/offers/components/OfferCard";
import { Offer } from "@/src/models/Offer";
import { Order } from "@/src/models/Order";
import { getOfferStatusLabel, getOfferStatusColor } from "./utils/offerStatus";
import { formatAmount } from "./utils/formatters";

interface Props {
  offers: Offer[];
  ordersByOffer: Order[];
  userId?: number;
  isSeller: boolean;
  isClient: boolean;
  onRefetchOrders: () => Promise<any>;
  onRefetchOffers: () => Promise<any>;
}

const PAGE_SIZE = 10;

export default function OffersPageContent({
  offers,
  ordersByOffer,
  userId,
  isSeller,
  isClient,
  onRefetchOrders,
  onRefetchOffers,
}: Props) {
  const [page, setPage] = useState(1);
  const [counterValues, setCounterValues] = useState<Record<number, string>>({});

  const totalPages = Math.max(1, Math.ceil(offers.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);

  const displayedOffers = useMemo(
    () =>
      offers.slice(
        (safePage - 1) * PAGE_SIZE,
        safePage * PAGE_SIZE
      ),
    [offers, safePage]
  );

  return (
    <>
      {displayedOffers.map((offer) => (
        <OfferCard
          key={offer.id}
          offer={offer}
          userId={userId}
          isSellerView={isSeller || !isClient}
          ordersByOffer={ordersByOffer}
          counterValue={counterValues[offer.id] ?? ""}
          offerStatusLabel={getOfferStatusLabel}
          offerStatusColor={getOfferStatusColor}
          formatAmount={formatAmount}
          onCounterChange={(id: number, value: string) =>
            setCounterValues((p) => ({ ...p, [id]: value }))
          }
          onRefetchOrders={onRefetchOrders}
          onRefetchOffers={onRefetchOffers}
        />
      ))}

      {totalPages > 1 && (
        <div className="flex justify-center gap-2 mt-6">
          <button
            disabled={safePage === 1}
            onClick={() => setPage((p) => p - 1)}
          >
            Précédent
          </button>

          {Array.from({ length: totalPages }, (_, i) => i + 1).map(
            (p) => (
              <button
                key={p}
                onClick={() => setPage(p)}
                className={p === safePage ? "font-bold" : ""}
              >
                {p}
              </button>
            )
          )}

          <button
            disabled={safePage === totalPages}
            onClick={() => setPage((p) => p + 1)}
          >
            Suivant
          </button>
        </div>
      )}
    </>
  );
}
