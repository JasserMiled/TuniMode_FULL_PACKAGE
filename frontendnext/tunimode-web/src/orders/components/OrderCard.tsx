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

  return (
    <div
      key={order.id}
      onClick={handleCardClick}
      className="bg-gray-100 rounded-xl p-4 mb-4 shadow hover:shadow-md cursor-pointer"
    >
      <div className="flex flex-col lg:flex-row gap-4">
        <OrderListingPreview
          listing={listing}
          onStopPropagation={stopPropagation}
        />

        <div className="order-2 lg:order-1 flex-1 min-w-0 flex flex-col justify-center">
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
            referenceTotal={presentation.referenceTotal}
            proposedTotal={presentation.proposedTotal}
            totalAmount={order.totalAmount}
            formatAmount={formatAmount}
          />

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
  );
}
