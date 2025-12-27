"use client";

import { useMemo, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";

import { Protected } from "@/src/components/app/Protected";
import { useAuth } from "@/src/context/AuthContext";
import AppHeader from "@/src/components/AppHeader";
import ListingCard from "@/src/components/ListingCard";
import RatingStars from "@/src/components/RatingStars";
import UserRatingLink from "@/src/components/UserRatingLink";
import { offersClient } from "@/src/services/offersClient";
import {
  clientOrdersQueryOptions,
  offersQueryOptions,
  sellerOrdersQueryOptions,
} from "@/src/services/queries";
import { sanitizeText } from "@/src/utils/sanitize";

export default function OfferDetailPage() {
  const params = useParams<{ id: string }>();
  const { user } = useAuth();
  const [error, setError] = useState<string | null>(null);
  const [counterValue, setCounterValue] = useState("");

  const offerId = Number(params?.id);

  const extractError = (e: unknown) =>
    e instanceof Error ? e.message : "Une erreur est survenue";

  const offersQuery = useQuery({
    ...offersQueryOptions,
    enabled: Boolean(user),
  });
  const isClient = user?.role === "client";
  const isSeller = user?.role === "seller";

  const clientOrdersQuery = useQuery({
    ...clientOrdersQueryOptions,
    enabled: isClient,
  });

  const sellerOrdersQuery = useQuery({
    ...sellerOrdersQueryOptions,
    enabled: isSeller,
  });

  const offers = offersQuery.data ?? [];
  const clientOrders = clientOrdersQuery.data ?? [];
  const sellerOrders = sellerOrdersQuery.data ?? [];
  const fetchError = offersQuery.error ? extractError(offersQuery.error) : null;
  const combinedError = error ?? fetchError;

  const offer = useMemo(
    () => offers.find((item) => item.id === offerId) ?? null,
    [offers, offerId]
  );

  const isLoading = offersQuery.isLoading;
  const offerNotFound = !offer && !isLoading && !combinedError;

  const formatAmount = (value?: number | null) => Number(value ?? 0).toFixed(2);

  const offerStatusLabel = (status: string) => {
    switch (status) {
      case "ORDER_CREATED":
        return "Commande créée";
      case "OFFER_SUBMITTED":
        return "Offre soumise";
      case "COUNTER_OFFER_SENT":
        return "Contre-offre";
      case "OFFER_ACCEPTED":
        return "Offre acceptée";
      case "OFFER_REJECTED":
        return "Offre refusée";
      case "OFFER_EXPIRED":
        return "Offre expirée";
      case "WAITING_FOR_BUYER_CONFIRMATION":
        return "En attente de confirmation";
      default:
        return status;
    }
  };

  const offerStatusColor = (status: string) => {
    switch (status) {
      case "ORDER_CREATED":
        return "bg-emerald-100 text-emerald-700";
      case "OFFER_ACCEPTED":
        return "bg-emerald-100 text-emerald-700";
      case "OFFER_REJECTED":
        return "bg-red-100 text-red-700";
      case "OFFER_EXPIRED":
        return "bg-gray-100 text-gray-600";
      case "COUNTER_OFFER_SENT":
        return "bg-blue-100 text-blue-700";
      case "WAITING_FOR_BUYER_CONFIRMATION":
        return "bg-amber-100 text-amber-700";
      case "OFFER_SUBMITTED":
      default:
        return "bg-purple-100 text-purple-700";
    }
  };

  const isBuyerOffer = offer?.buyerId === user?.id;
  const isSellerOffer = offer?.sellerId === user?.id;
  const isTerminal =
    offer?.status === "OFFER_REJECTED" || offer?.status === "OFFER_EXPIRED";
  const isAccepted = offer?.status === "OFFER_ACCEPTED";
  const orders = isClient ? clientOrders : sellerOrders;
  const orderForOffer = useMemo(
    () => (offer ? orders.find((order) => order.offerId === offer.id) ?? null : null),
    [offer, orders]
  );
  const offerStatus = offer?.status;
const canShowActions =
  Boolean(offer) &&
  !orderForOffer &&
  !isTerminal &&
  !isAccepted &&
  (isBuyerOffer || isSellerOffer) &&
  (offerStatus === "OFFER_SUBMITTED" ||
    offerStatus === "COUNTER_OFFER_SENT" ||
    offerStatus === "WAITING_FOR_BUYER_CONFIRMATION");
  const isAwaitingResponse =
    offer?.status === "COUNTER_OFFER_SENT" && offer?.lastSenderId === user?.id;
  const canRespond = canShowActions && !isAwaitingResponse;

  const refetchOffers = () => offersQuery.refetch();

  const referenceTotal =
    orderForOffer?.defaultTotalAmount ??
    offer?.defaultPrice ??
    offer?.product.price ??
    0;
  const proposedTotal = orderForOffer?.proposedTotalAmount ?? offer?.lastPrice ?? 0;
  const totalFinal = orderForOffer?.totalAmount ?? offer?.lastPrice ?? 0;

  const formattedOfferDate = orderForOffer?.createdAt ?? offer?.createdAt;
  const formattedDate = formattedOfferDate
    ? new Date(formattedOfferDate).toLocaleDateString("fr-FR")
    : "—";

  const sellerUserId = offer?.product.userId;
  const safeSellerName = sanitizeText(offer?.product.sellerName);
  const sellerRating = offer?.product.sellerRating ?? 0;
  const sellerReviewsCount = offer?.product.sellerReviewsCount ?? 0;

  const safeOfferColor = sanitizeText(orderForOffer?.color);
  const safeOfferSize = sanitizeText(orderForOffer?.size);

  const handleAccept = async () => {
    if (!offer) return;
    try {
      await offersClient.acceptOffer(offer.id);
      await refetchOffers();
    } catch (e) {
      setError(extractError(e));
    }
  };

  const handleReject = async () => {
    if (!offer) return;
    try {
      await offersClient.rejectOffer(offer.id);
      await refetchOffers();
    } catch (e) {
      setError(extractError(e));
    }
  };

  const handleCounter = async () => {
    if (!offer) return;
    const nextValue = Number(counterValue);
    if (!Number.isFinite(nextValue) || nextValue <= 0) {
      return;
    }
    try {
      await offersClient.counterOffer(offer.id, nextValue);
      setCounterValue("");
      await refetchOffers();
    } catch (e) {
      setError(extractError(e));
    }
  };

  const handleConfirm = async () => {
    if (!offer) return;
    try {
      await offersClient.confirmOffer(offer.id);
      await refetchOffers();
    } catch (e) {
      setError(extractError(e));
    }
  };

  return (
    <Protected>
      <AppHeader />
      <main className="min-h-screen bg-gray-50">
        <div className="max-w-6xl mx-auto px-4 py-10">
          <div className="flex items-center justify-between mb-6">
            <div>
              <Link
                href="/orders?tab=offers"
                className="text-sm text-blue-600 underline"
              >
                Retour aux offres
              </Link>
              <h1 className="text-2xl font-bold text-gray-800 mt-2">
                Détail de l’offre
              </h1>
            </div>
          </div>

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

          {offer && (
            <div className="bg-white rounded-xl shadow p-6">
              <div className="flex flex-col lg:flex-row gap-6">
                <div className="w-full lg:w-[160px] flex justify-center">
                  <div className="w-[140px]">
                    <ListingCard listing={offer.product} compact />
                  </div>
                </div>

                <div className="flex-1 space-y-4">
                  <div className="flex items-center gap-3 flex-wrap">
                    <h2 className="text-lg font-semibold">
                      {sanitizeText(offer.product.title)}
                    </h2>
                  </div>

                  <div className="text-sm text-gray-700 space-y-1">
                    <div>
                      <span className="text-gray-600 mr-2">Statut :</span>
                      {(() => {
                        const displayStatus = orderForOffer
                          ? "ORDER_CREATED"
                          : offer.status;
                        return (
                          <span
                            className={`px-3 py-1 rounded-full text-xs font-semibold ${offerStatusColor(
                              displayStatus
                            )}`}
                          >
                            {offerStatusLabel(displayStatus)}
                          </span>
                        );
                      })()}
                      <span className="ml-3 px-3 py-1 rounded-full text-xs font-semibold bg-amber-100 text-amber-700">
                        Offre
                      </span>
                    </div>

                    {isClient && sellerUserId && (
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-gray-600">Vendeur :</span>
                        <UserRatingLink
                          userId={sellerUserId}
                          fallbackName={safeSellerName}
                          className="font-medium text-[#036BC3]"
                        />
                        {sellerReviewsCount > 0 && (
                          <>
                            <RatingStars rating={sellerRating} size="sm" />
                            <span className="text-xs text-gray-500">
                              ({sellerReviewsCount} avis)
                            </span>
                          </>
                        )}
                      </div>
                    )}

                    <p>
                      Référence commande :{" "}
                      <span className="text-gray-800 font-medium">
                        {sanitizeText(orderForOffer?.orderReference) || "—"}
                      </span>
                    </p>
                    <p>
                      Date de commande :{" "}
                      <span className="text-gray-800 font-medium">
                        {formattedDate}
                      </span>
                    </p>
                    <p>
                      Type :{" "}
                      <span className="text-gray-800 font-medium">Offre</span>
                    </p>
                    <p>
                      Total par défaut :{" "}
                      <span className="text-gray-800 font-medium">
                        {formatAmount(referenceTotal)} DT
                      </span>
                    </p>
                    <p>
                      Prix proposé :{" "}
                      <span className="text-gray-800 font-medium">
                        {formatAmount(proposedTotal)} DT
                      </span>
                    </p>
                    <p>
                      Total final :{" "}
                      <span className="text-gray-800 font-medium">
                        {formatAmount(totalFinal)} DT
                      </span>
                    </p>
                    <p>
                      Quantité :{" "}
                      <span className="text-gray-800 font-medium">
                        {orderForOffer?.quantity ?? offer.quantity}
                      </span>
                    </p>
                    <p>
                      Mode :{" "}
                      <span className="text-gray-800 font-medium">
                        {(orderForOffer?.receptionMode ?? offer.receptionMode) ===
                        "livraison"
                          ? "Livraison"
                          : "Retrait"}
                      </span>
                    </p>
                    <p>
                      Couleur :{" "}
                      <span className="text-gray-800 font-medium">
                        {safeOfferColor || "—"}
                      </span>
                    </p>
                    <p>
                      Taille :{" "}
                      <span className="text-gray-800 font-medium">
                        {safeOfferSize || "—"}
                      </span>
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {isBuyerOffer && isAccepted && !orderForOffer && (
                      <button
                        onClick={handleConfirm}
                        className="bg-emerald-600 text-white px-3 py-1 rounded-lg"
                      >
                        Confirmer
                      </button>
                    )}

                    {canShowActions && (
                      <>
                        <button
                          onClick={handleAccept}
                          disabled={!canRespond}
                          className={`px-3 py-1 rounded-lg ${
                            canRespond
                              ? "bg-blue-600 text-white"
                              : "bg-gray-200 text-gray-500 cursor-not-allowed"
                          }`}
                        >
                          Accepter
                        </button>
                        <button
                          onClick={handleReject}
                          disabled={!canRespond}
                          className={`px-3 py-1 rounded-lg border ${
                            canRespond
                              ? "border-red-500 text-red-600"
                              : "border-gray-200 text-gray-400 cursor-not-allowed"
                          }`}
                        >
                          Refuser
                        </button>
                      </>
                    )}
                  </div>

                  {canShowActions && (
                    <div className="flex flex-wrap gap-2 items-center">
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        value={counterValue}
                        onChange={(e) => setCounterValue(e.target.value)}
                        placeholder="Votre contre-offre"
                        disabled={!canRespond}
                        className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                      <button
                        onClick={handleCounter}
                        disabled={!canRespond}
                        className={`px-3 py-1 rounded-lg border ${
                          canRespond
                            ? "border-blue-500 text-blue-600"
                            : "border-gray-200 text-gray-400 cursor-not-allowed"
                        }`}
                      >
                        Contre-offre
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
    </Protected>
  );
}
