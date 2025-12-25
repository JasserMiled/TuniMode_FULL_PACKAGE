"use client";

import { useRouter } from "next/navigation";
import { Order } from "@/src/models/Order";
import { Listing } from "@/src/models/Listing";
import ListingCard from "@/src/components/ListingCard";
import UserRatingLink from "@/src/components/UserRatingLink";
import { sanitizeText } from "@/src/utils/sanitize";
import { ordersClient } from "@/src/services/ordersClient";

type Props = {
  order: Order;
  listing: Listing | null | undefined;
  isSellerView: boolean;

  // Helpers (ceux déjà dans OrdersPage)
  statusLabel: (status: string) => string;
  statusColor: (status: string) => string;
  formatAmount: (value?: number | null) => string;
  formatOrderDate: (value?: string | null) => string;

  // Actions
  refetchOrders: () => Promise<any>;
};

export default function OrderContainer({
  order,
  listing,
  isSellerView,
  statusLabel,
  statusColor,
  formatAmount,
  formatOrderDate,
  refetchOrders,
}: Props) {
  const router = useRouter();

  const safeListingTitle = sanitizeText(order.listingTitle);
  const safeClientName = sanitizeText(order.clientName);
  const safeSellerName = sanitizeText(order.sellerName);

  const isOfferOrder = order.orderType === "OFFER_ORDER";
  const referenceTotal = order.defaultTotalAmount ?? order.totalAmount;
  const proposedTotal = order.proposedTotalAmount ?? order.totalAmount;

  return (
    <div
      key={order.id}
      onClick={() => router.push(`/orders/${order.id}`)}
      className="bg-gray-100 rounded-xl p-4 mb-4 shadow hover:shadow-md cursor-pointer"
    >
      {/* RESPONSIVE LAYOUT */}
      <div className="flex flex-col lg:flex-row gap-4">
        {/* LISTING (TOP on mobile) */}
        <div className="order-1 lg:order-2 w-full lg:w-[120px] flex items-start lg:items-center justify-center lg:justify-end">
          <div onClick={(e) => e.stopPropagation()}>
            {listing ? (
              <div
                className="w-[100px] shrink-0"
                onClick={(e) => e.stopPropagation()}
              >
                <ListingCard listing={listing} compact />
              </div>
            ) : (
              <div className="text-sm text-gray-500 italic">
                Annonce supprimée
              </div>
            )}
          </div>
        </div>

        {/* INFOS + BUTTONS */}
        <div className="order-2 lg:order-1 flex-1 min-w-0 flex flex-col justify-center">
          {/* Header only clickable (avoid mobile tap hijack) */}
          <div className="flex items-center gap-2 flex-wrap">
            <p className="font-semibold">{safeListingTitle}</p>
            <span
              className={`px-3 py-1 rounded-full text-xs font-semibold ${statusColor(
                order.status
              )}`}
            >
              {statusLabel(order.status)}
            </span>
            {isOfferOrder && (
              <span className="px-3 py-1 rounded-full text-xs font-semibold bg-amber-100 text-amber-700">
                Offre
              </span>
            )}
          </div>

          {isSellerView && (
            <div
              className="text-sm mt-1 inline-flex items-center gap-1 whitespace-nowrap"
              onClick={(e) => e.stopPropagation()}
            >
              {order.clientId ? (
                <>
                  <div
                    className="text-sm mt-1 inline-flex items-center gap-1"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <span className="text-gray-600">Client :</span>
                    <UserRatingLink
                      userId={order.clientId}
                      fallbackName={safeClientName}
                      className="inline-flex items-center gap-1 underline"
                    />
                  </div>
                </>
              ) : (
                <span className="text-gray-400 italic">Client introuvable</span>
              )}
            </div>
          )}

          {!isSellerView && (
            <div
              className="text-sm mt-1 inline-flex items-center gap-1"
              onClick={(e) => e.stopPropagation()}
            >
              {order.sellerId ? (
                <>
                  <div
                    className="text-sm mt-1 inline-flex items-center gap-1"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <span className="text-gray-600">Vendeur :</span>
                    <UserRatingLink
                      userId={order.sellerId}
                      fallbackName={safeSellerName}
                      className="inline-flex items-center gap-1 underline"
                    />
                  </div>
                </>
              ) : (
                <span className="text-gray-400 italic">Vendeur introuvable</span>
              )}
            </div>
          )}

          {!isSellerView && (
            <p className="text-sm text-gray-600 mt-1">
              Date de commande : {formatOrderDate(order.createdAt)}
            </p>
          )}

          <p className="text-sm text-gray-600 mt-1">
            Mode : {order.receptionMode === "livraison" ? "Livraison" : "Retrait"}
          </p>
          <p className="text-sm text-gray-600">Quantité : {order.quantity}</p>

          {isOfferOrder ? (
            <>
              <p className="text-sm text-gray-600">
                Total par défaut : {formatAmount(referenceTotal)} TND
              </p>
              <p className="text-sm text-gray-800 font-semibold">
                Prix proposé : {formatAmount(proposedTotal)} TND
              </p>
            </>
          ) : (
            <p className="text-sm text-gray-600">
              Total : {formatAmount(order.totalAmount)} TND
            </p>
          )}

          {/* CLIENT ACTION */}
          {!isSellerView && order.status === "pending" && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                ordersClient.cancelOrder(order.id).then(() => void refetchOrders());
              }}
              className="mt-3 border border-red-500 text-red-600 px-4 py-2 rounded-lg mx-auto block"
            >
              Annuler la commande
            </button>
          )}

          {/* SELLER ACTIONS */}
          {isSellerView && order.status === "pending" && (
            <div className="flex flex-wrap gap-2 mt-3">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  ordersClient
                    .updateSellerOrderStatus(order.id, "confirmed")
                    .then(() => void refetchOrders());
                }}
                className="bg-blue-600 text-white px-3 py-1 rounded-lg"
              >
                Confirmer
              </button>

              <button
                onClick={(e) => {
                  e.stopPropagation();
                  ordersClient
                    .updateSellerOrderStatus(order.id, "cancelled")
                    .then(() => void refetchOrders());
                }}
                className="border border-red-500 text-red-600 px-3 py-1 rounded-lg"
              >
                Annuler
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
