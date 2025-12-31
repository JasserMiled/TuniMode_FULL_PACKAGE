"use client";

import type { Offer } from "@/src/models/Offer";
import type { Order } from "@/src/models/Order";
import OfferHeader from "@/src/offers/components/OfferHeader";
import OfferListingPreview from "@/src/offers/components/OfferListingPreview";
import OfferParticipants from "@/src/offers/components/OfferParticipants";
import OfferMeta from "@/src/offers/components/OfferMeta";
import OfferPricing from "@/src/offers/components/OfferPricing";
import BuyerOfferActions from "@/src/offers/components/OfferActions/BuyerOfferActions";
import SellerOfferActions from "@/src/offers/components/OfferActions/SellerOfferActions";
import CounterOfferInput from "@/src/offers/components/OfferActions/CounterOfferInput";
import { useOfferNavigation } from "@/src/offers/components/hooks/useOfferNavigation";
import { useOfferPermissions } from "@/src/offers/components/hooks/useOfferPermissions";
import { useOfferPresentation } from "@/src/offers/components/hooks/useOfferPresentation";

type Props = {
  offer: Offer;
  userId?: number;
  isSellerView: boolean;
  ordersByOffer: Order[];
  counterValue: string;
  offerStatusLabel: (status: string) => string;
  offerStatusColor: (status: string) => string;
  formatAmount: (value?: number | null) => string;
  onRefetchOrders: () => Promise<any>;
  onRefetchOffers: () => Promise<any>;
  onCounterChange: (offerId: number, value: string) => void;
};

export default function OfferCard({
  offer,
  userId,
  isSellerView,
  ordersByOffer,
  counterValue,
  offerStatusLabel,
  offerStatusColor,
  formatAmount,
  onRefetchOrders,
  onRefetchOffers,
  onCounterChange,
}: Props) {
  const { handleCardClick, stopPropagation } = useOfferNavigation({
    offerId: offer.id,
  });

  const permissions = useOfferPermissions({
    offer,
    userId,
    ordersByOffer,
  });

  const presentation = useOfferPresentation({
    offer,
    ordersByOffer,
  });

  const statusLabel = offerStatusLabel(presentation.displayStatus);
  const statusColorClass = offerStatusColor(presentation.displayStatus);

  return (
    <div
      onClick={handleCardClick}
      className="bg-white rounded-sm p-4 mb-4 border border-neutral-200 shadow-sm cursor-pointer transition hover:shadow-md"
    >
      <div className="flex flex-col lg:flex-row gap-4">

        {/* LISTING CARD - GAUCHE (centrée verticalement) */}
        <div className="lg:w-32 flex-shrink-0 self-center">
          <OfferListingPreview
            listing={offer.product}
            onStopPropagation={stopPropagation}
          />
        </div>

        {/* DROITE : TEXTE + ACTIONS */}
        <div className="flex-1 min-w-0 flex">

          {/* TEXTE */}
          <div className="flex-1 flex flex-col gap-1">
            <OfferHeader
              title={presentation.safeProductTitle}
              statusLabel={statusLabel}
              statusColorClass={statusColorClass}
            />

            <OfferParticipants
              isSellerView={isSellerView}
              buyerId={offer.buyerId}
              sellerId={offer.sellerId}
              buyerName={presentation.safeBuyerName}
              sellerName={presentation.safeSellerName}
              onStopPropagation={stopPropagation}
            />

            <OfferMeta
              createdAt={offer.createdAt}
              receptionMode={offer.receptionMode}
              quantity={offer.quantity}
              color={offer.color ?? null}
            />

            <OfferPricing
              referenceTotal={presentation.referenceTotal}
              proposedPrice={offer.lastPrice}
              formatAmount={formatAmount}
            />
          </div>

          {/* ACTIONS + CONTRE-OFFRE (centrées verticalement) */}
          <div className="ml-4 self-center">
            <div className="flex flex-col gap-3 items-end">

              {permissions.isBuyer && (
                <BuyerOfferActions
                  offer={offer}
                  userId={userId}
                  canRespond={permissions.canRespond}
                  hasCreatedOrder={permissions.hasCreatedOrder}
                  isTerminal={permissions.isTerminal}
                  isOfferAccepted={presentation.isOfferAccepted}
                  onRefetchOrders={onRefetchOrders}
                  onRefetchOffers={onRefetchOffers}
                  onStopPropagation={stopPropagation}
                />
              )}

              {permissions.isSeller && (
                <SellerOfferActions
                  offer={offer}
                  userId={userId}
                  canRespond={permissions.canRespond}
                  hasCreatedOrder={permissions.hasCreatedOrder}
                  isTerminal={permissions.isTerminal}
                  isOfferAccepted={presentation.isOfferAccepted}
                  onRefetchOrders={onRefetchOrders}
                  onRefetchOffers={onRefetchOffers}
                  onStopPropagation={stopPropagation}
                />
              )}

              <CounterOfferInput
                offer={offer}
                value={counterValue}
                canRespond={permissions.canRespond}
                canCounter={permissions.canCounter}
                onCounterChange={onCounterChange}
                onRefetchOrders={onRefetchOrders}
                onRefetchOffers={onRefetchOffers}
                onStopPropagation={stopPropagation}
              />
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
