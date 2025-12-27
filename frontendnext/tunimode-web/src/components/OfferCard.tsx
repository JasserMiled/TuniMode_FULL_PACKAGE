"use client";

import { useRouter } from "next/navigation";
import { Offer } from "@/src/models/Offer";
import { Order } from "@/src/models/Order";
import ListingCard from "@/src/components/ListingCard";
import UserRatingLink from "@/src/components/UserRatingLink";
import { sanitizeText } from "@/src/utils/sanitize";
import { offersClient } from "@/src/services/offersClient";

type Props = {
  offer: Offer;
  userId?: number;
  isSellerView: boolean;

  // Data calculée côté page
  ordersByOffer: Order[];
  counterValue: string;

  // Helpers
  offerStatusLabel: (status: string) => string;
  offerStatusColor: (status: string) => string;
  formatAmount: (value?: number | null) => string;

  // Actions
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
  const router = useRouter();

  /* ---------------- HELPERS (COMME OrderContainer) ---------------- */

  const formatDate = (value?: string | null) => {
    if (!value) return "Date inconnue";
    const parsed = new Date(value);
    if (Number.isNaN(parsed.getTime())) return "Date inconnue";
    return new Intl.DateTimeFormat("fr-FR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    }).format(parsed);
  };

  const safeProductTitle = sanitizeText(offer.product.title);
  const safeBuyerName = sanitizeText(offer.buyerName);
  const safeSellerName = sanitizeText(offer.sellerName);

  const orderForOffer = ordersByOffer.find(
    (order) => order.offerId === offer.id
  );

  const hasCreatedOrder = Boolean(orderForOffer);

  const isTerminal =
    offer.status === "OFFER_REJECTED" || offer.status === "OFFER_EXPIRED";

  const isAccepted = offer.status === "OFFER_ACCEPTED";

  const isBuyerOffer = offer.buyerId === userId;
  const isSellerOffer = offer.sellerId === userId;

  const canShowActions =
    !hasCreatedOrder &&
    !isTerminal &&
    !isAccepted &&
    (isBuyerOffer || isSellerOffer) &&
    (offer.status === "OFFER_SUBMITTED" ||
      offer.status === "COUNTER_OFFER_SENT" ||
      offer.status === "WAITING_FOR_BUYER_CONFIRMATION");

const isAwaitingResponse =
  offer.lastSenderId === userId &&
  (offer.status === "COUNTER_OFFER_SENT" ||
   offer.status === "OFFER_SUBMITTED");

const waitingLabel =
  offer.lastSenderId === offer.buyerId
    ? "En attente de la réponse du vendeur"
    : "En attente de la réponse du client";
  
  const canRespond = canShowActions && !isAwaitingResponse;

  const referenceTotal =
    offer.defaultPrice ?? offer.product.price;

  /* ---------------- UI ---------------- */

  return (
    <div
      onClick={() => router.push(`/offers/${offer.id}`)}
      className="bg-gray-100 rounded-xl p-4 mb-4 shadow hover:shadow-md cursor-pointer"
    >
      {/* RESPONSIVE LAYOUT (IDENTIQUE OrderContainer) */}
      <div className="flex flex-col lg:flex-row gap-4">
        {/* LISTING */}
        <div className="order-1 lg:order-2 w-full lg:w-[120px] flex items-start lg:items-center justify-center lg:justify-end">
          <div
            className="w-[100px] shrink-0"
            onClick={(e) => e.stopPropagation()}
          >
            <ListingCard listing={offer.product} compact />
          </div>
        </div>

        {/* INFOS + ACTIONS */}
        <div className="order-2 lg:order-1 flex-1 min-w-0 flex flex-col justify-center">
          {/* HEADER */}
          <div className="flex items-center gap-2 flex-wrap">
            <p className="font-semibold">{safeProductTitle}</p>
            <span
              className={`px-3 py-1 rounded-full text-xs font-semibold ${offerStatusColor(
                hasCreatedOrder ? "ORDER_CREATED" : offer.status
              )}`}
            >
              {offerStatusLabel(
                hasCreatedOrder ? "ORDER_CREATED" : offer.status
              )}
            </span>
            <span className="px-3 py-1 rounded-full text-xs font-semibold bg-amber-100 text-amber-700">
              Offre
            </span>
          </div>

          {/* CLIENT / VENDEUR (COMME OrderContainer) */}
          <div
            className="text-sm mt-1 inline-flex items-center gap-1"
            onClick={(e) => e.stopPropagation()}
          >
            {isSellerView ? (
              <>
                <span className="text-gray-600">Client :</span>
                <UserRatingLink
                  userId={offer.buyerId}
                  fallbackName={safeBuyerName}
                  className="inline-flex items-center gap-1 underline"
                />
              </>
            ) : (
              <>
                <span className="text-gray-600">Vendeur :</span>
                <UserRatingLink
                  userId={offer.sellerId}
                  fallbackName={safeSellerName}
                  className="inline-flex items-center gap-1 underline"
                />
              </>
            )}
          </div>

          {/* DATE */}
          <p className="text-sm text-gray-600 mt-1">
            Date de commande : {formatDate(offer.createdAt)}
          </p>

          {/* MODE */}
          <p className="text-sm text-gray-600 mt-1">
            Mode : {offer.receptionMode === "livraison" ? "Livraison" : "Retrait"}
          </p>

          {/* QUANTITÉ */}
          <p className="text-sm text-gray-600">
            Quantité : {offer.quantity}
          </p>

          {/* PRIX */}
          <p className="text-sm text-gray-600">
            Total par défaut : {formatAmount(referenceTotal)} TND
          </p>
          <p className="text-sm text-gray-800 font-semibold">
            Prix proposé : {formatAmount(offer.lastPrice)} TND
          </p>

          {/* ACTIONS (INCHANGÉES) */}
         {/* ACTIONS */}
<div className="flex flex-wrap gap-2 mt-3">
  {/* CONFIRMATION ACHETEUR */}
  {isBuyerOffer && isAccepted && !hasCreatedOrder && (
    <button
      onClick={(e) => {
        e.stopPropagation();
        offersClient
          .confirmOffer(offer.id)
          .then(() =>
            Promise.all([onRefetchOrders(), onRefetchOffers()])
          );
      }}
      className="bg-emerald-600 text-white px-3 py-1 rounded-lg"
    >
      Confirmer
    </button>
  )}

  {/* ACTIONS DISPONIBLES */}
  {canShowActions && canRespond && (
    <>
      <button
        onClick={(e) => {
          e.stopPropagation();
          offersClient
            .acceptOffer(offer.id)
            .then(() => onRefetchOffers());
        }}
        className="bg-blue-600 text-white px-3 py-1 rounded-lg"
      >
        Accepter
      </button>

      <button
        onClick={(e) => {
          e.stopPropagation();
          offersClient
            .rejectOffer(offer.id)
            .then(() => onRefetchOffers());
        }}
        className="border border-red-500 text-red-600 px-3 py-1 rounded-lg"
      >
        Refuser
      </button>
    </>
  )}

  {/* MESSAGE D’ATTENTE */}
  {canShowActions && !canRespond && (
    <span className="text-sm text-gray-500 italic">
      {waitingLabel}
    </span>
  )}
</div>

{/* CONTRE-OFFRE (SEULEMENT SI ON PEUT RÉPONDRE) */}
{canShowActions && canRespond && (
  <div className="mt-3 flex flex-wrap gap-2 items-center">
<input
  type="number"
  min="0"
  step="0.01"
  value={counterValue}
  disabled={!canRespond}
  onClick={(e) => e.stopPropagation()}
  onChange={(e) => onCounterChange(offer.id, e.target.value)}
  placeholder="Votre contre-offre"
  className={`border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 ${
    !canRespond
      ? "bg-gray-100 cursor-not-allowed"
      : "border-gray-200 focus:ring-blue-500"
  }`}
/>
    <button
      onClick={(e) => {
        e.stopPropagation();
        const nextValue = Number(counterValue);
        if (!Number.isFinite(nextValue) || nextValue <= 0) return;

        offersClient
          .counterOffer(offer.id, nextValue)
          .then(() => onRefetchOffers());
      }}
      className="border border-blue-500 text-blue-600 px-3 py-1 rounded-lg"
    >
      Contre-offre
    </button>
  </div>
)}

          
        </div>
      </div>
    </div>
  );
}
