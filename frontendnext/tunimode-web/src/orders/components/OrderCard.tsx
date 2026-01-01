"use client";

import type { Order } from "@/src/models/Order";
import type { Listing } from "@/src/models/Listing";
import OrderHeader from "./OrderHeader";
import OrderListingPreview from "./OrderListingPreview";
import OrderParticipants from "./OrderParticipants";
import OrderPricing from "./OrderPricing";
import OrderMeta from "./OrderMeta";
import ClientOrderActions from "./OrderActions/ClientOrderActions";
import SellerOrderActions from "./OrderActions/SellerOrderActions";
import { useOrderNavigation } from "./hooks/useOrderNavigation";
import { useOrderPresentation } from "./hooks/useOrderPresentation";
import { useOrderPermissions } from "./hooks/useOrderPermissions";
import type { OrderRole } from "./domain/orderWorkflow";

type Props = {
  order: Order;
  listing: Listing | null | undefined;
  isSellerView: boolean;
  statusLabel: (status: string) => string;
  statusColor: (status: string) => string;
  formatAmount: (value?: number | null) => string;
  formatOrderDate: (value?: string | null) => string;
  refetchOrders: () => Promise<any>;
};

export default function OrderCard({
  order,
  listing,
  isSellerView,
  statusLabel,
  statusColor,
  formatAmount,
  formatOrderDate,
  refetchOrders,
}: Props) {
  const role: OrderRole = isSellerView ? "seller" : "client";
  const { handleCardClick, stopPropagation } = useOrderNavigation(order.id);
  const presentation = useOrderPresentation(order);
  const permissions = useOrderPermissions(order, role);
  const statusText = statusLabel(order.status);
  const statusColorClass = statusColor(order.status);
  const deliveryPrice = order.deliveryPrice ?? listing?.deliveryPrice ?? 0;
  const unitPrice =
    order.unitPrice ??
    listing?.price ??
    (order.defaultTotalAmount
      ? (order.defaultTotalAmount - deliveryPrice) / order.quantity
      : null);
  const productTotal =
    unitPrice !== null && unitPrice !== undefined
      ? unitPrice * order.quantity
      : order.defaultTotalAmount
        ? order.defaultTotalAmount - deliveryPrice
        : null;

  return (
    <div
      key={order.id}
      onClick={handleCardClick}
	  className="bg-white rounded-sm p-4 mb-4 border border-neutral-200 shadow-sm p-4 cursor-pointer transition hover:shadow-md"
      
    >
      <div className="flex flex-col lg:flex-row gap-3">
        
        {/* LISTING CARD - GAUCHE */}
        <div className="lg:w-32 flex-shrink-0">
          <OrderListingPreview
            listing={listing}
            onStopPropagation={stopPropagation}
          />
        </div>

        {/* DROITE : CONTENU + ACTIONS */}
        <div className="flex-1 min-w-0 flex ">
          
          {/* CONTENU */}
          <div className="flex-1 flex flex-col gap-0">
            <OrderHeader
              title={presentation.safeListingTitle}
              statusLabel={statusText}
              statusColorClass={statusColorClass}
              isOfferOrder={presentation.isOfferOrder}
            />

            <OrderParticipants
              order={order}
              isSellerView={permissions.isSellerView}
              safeClientName={presentation.safeClientName}
              safeSellerName={presentation.safeSellerName}
              onStopPropagation={stopPropagation}
            />

            <OrderMeta
              order={order}
              isSellerView={permissions.isSellerView}
              formatOrderDate={formatOrderDate}
            />

            <OrderPricing
              isOfferOrder={presentation.isOfferOrder}
              productTotal={productTotal}
              deliveryPrice={deliveryPrice}
              referenceTotal={presentation.referenceTotal}
              proposedTotal={presentation.proposedTotal}
              totalAmount={order.totalAmount}
              formatAmount={formatAmount}
            />
          </div>

          {/* ACTIONS - HAUT DROITE */}
          <div className="ml-4 self-center">
            {permissions.isClientView ? (
              <ClientOrderActions
                order={order}
                onStopPropagation={stopPropagation}
                refetchOrders={refetchOrders}
              />
            ) : (
              <SellerOrderActions
                order={order}
                onStopPropagation={stopPropagation}
                refetchOrders={refetchOrders}
              />
            )}
          </div>

        </div>
      </div>
    </div>
  );
}
