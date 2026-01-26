"use client";

import { useMemo } from "react";
import { useParams } from "next/navigation";

import { Protected } from "@/src/components/app/Protected";
import AppHeader from "@/src/components/AppHeader";
import OfferActionsPanel from "@/src/offers/components/OfferActionsPanel";
import CounterOfferForm from "@/src/offers/components/CounterOfferForm";
import OfferDetailsList from "@/src/offers/components/OfferDetailsList";
import OfferHeader from "@/src/offers/components/OfferHeader";
import OfferProductSummary from "@/src/offers/components/OfferProductSummary";
import OfferSellerInfo from "@/src/offers/components/OfferSellerInfo";
import { getOfferDisplayValues, getFormattedOfferDate } from "@/src/offers/domain/offerDisplay";
import { getOfferTotals } from "@/src/offers/domain/offerTotals";
import { getOfferDisplayStatus, offerStatusColor, offerStatusLabel } from "@/src/offers/domain/offerStatus";
import { useOfferActions } from "@/src/offers/hooks/useOfferActions";
import { useOfferData } from "@/src/offers/hooks/useOfferData";
import { useOfferOrders } from "@/src/offers/hooks/useOfferOrders";
import { useOfferPermissions } from "@/src/offers/hooks/useOfferPermissions";

export default function OfferDetailPage() {
  const params = useParams<{ id: string }>();
  const offerId = Number(params?.id);

  const { offer, offersQuery, isLoading, error: fetchError, notFound } =
    useOfferData(offerId);
  const { orderForOffer, isOrderCreated, isClient } = useOfferOrders(offer);
  const permissions = useOfferPermissions(offer, orderForOffer, isOrderCreated);
  const { referenceTotal, proposedTotal, totalFinal } = getOfferTotals(offer, orderForOffer);

  const displayStatus = getOfferDisplayStatus(offer, isOrderCreated);
  const statusLabel = useMemo(
    () => (displayStatus ? offerStatusLabel(displayStatus) : ""),
    [displayStatus]
  );
  const statusClassName = useMemo(
    () => (displayStatus ? offerStatusColor(displayStatus) : ""),
    [displayStatus]
  );

  const displayValues = getOfferDisplayValues(offer, orderForOffer);
  const formattedDate = getFormattedOfferDate(offer, orderForOffer);

  const actions = useOfferActions({
    offer,
    refetchOffers: () => offersQuery.refetch(),
  });

  const combinedError = actions.error ?? fetchError;
  const offerNotFound = notFound && !combinedError;

  return (
    <Protected>
      <AppHeader />
      <main className="min-h-screen bg-gray-50">
        <div className="max-w-6xl mx-auto px-4 py-10">
          <OfferHeader />

          {isLoading && (
            <div className="bg-white rounded-xl shadow p-6">
              <p className="text-gray-600">Chargement de l’offre...</p>
            </div>
          )}

          {combinedError && (
            <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl p-4 mb-6">
              {combinedError}
            </div>
          )}

          {offerNotFound && (
            <div className="bg-white rounded-xl shadow p-6">
              <p className="text-gray-600">Offre introuvable.</p>
            </div>
          )}

          {offer && displayStatus && (
            <div className="bg-white rounded-xl shadow p-6">
              <OfferProductSummary
                listing={offer.product}
                title={displayValues.safeProductTitle}
              >
                <OfferDetailsList
                  statusLabel={statusLabel}
                  statusClassName={statusClassName}
                  sellerInfo={
                    isClient &&
                    displayValues.sellerUserId && (
                      <OfferSellerInfo
                        sellerUserId={displayValues.sellerUserId}
                        safeSellerName={displayValues.safeSellerName}
                        sellerRating={displayValues.sellerRating}
                        sellerReviewsCount={displayValues.sellerReviewsCount}
                      />
                    )
                  }
                  orderReference={displayValues.orderReference}
                  formattedDate={formattedDate}
                  referenceTotal={referenceTotal}
                  proposedTotal={proposedTotal}
                  totalFinal={totalFinal}
                  quantity={displayValues.quantity}
                  receptionModeLabel={displayValues.receptionModeLabel}
                  offerColor={displayValues.offerColor}
                  offerSize={displayValues.offerSize}
                />

                <OfferActionsPanel
                  canConfirm={permissions.canConfirm}
                  onConfirm={actions.handleConfirm}
                  canRespond={permissions.canRespond}
                  onAccept={actions.handleAccept}
                  onReject={actions.handleReject}
                />

                <CounterOfferForm
                  canRespond={permissions.canRespond}
                  counterValue={actions.counterValue}
                  onCounterValueChange={actions.setCounterValue}
                  onCounter={actions.handleCounter}
                />
              </OfferProductSummary>
            </div>
          )}
        </div>
      </main>
    </Protected>
  );
}
