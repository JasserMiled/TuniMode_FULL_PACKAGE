import { type SyntheticEvent, memo } from "react";
import Link from "next/link";
import UserRatingLink from "@/src/components/UserRatingLink";
import { Order } from "@/src/models/Order";
import { getParticipantInfo } from "../domain/participants";
import { isEligibleForReviewStatus } from "../domain/reviewEligibility";
import { VendorGroup as VendorGroupType } from "../domain/orderGroups";
import { OrderActionsBlock } from "./OrderActionsBlock";
import { OrderItemsList } from "./OrderItemsList";

type VendorGroupProps = {
  vendor: VendorGroupType;
  isSellerView: boolean;
  showAccordion: boolean;
  statusLabel: (s: string) => string;
  formatAmount: (n?: number | null) => string;
  onStopPropagation: (event: SyntheticEvent) => void;
  showSellerActions?: boolean;
  refetchOrders?: () => Promise<any>;
  onReviewRequested: (order: Order) => void;
  isOrderReviewed: (orderId: number) => boolean;
  canReviewOrder: (order: Order) => boolean;
};

const formatCurrency = (
  formatAmount: VendorGroupProps["formatAmount"],
  value: number
) => `${formatAmount(value)} €`;

const getReviewActionLabel = (isSellerView: boolean) =>
  isSellerView ? "Évaluer le client" : "Évaluer le vendeur";

const VendorGroupComponent = ({
  vendor,
  isSellerView,
  showAccordion,
  statusLabel,
  formatAmount,
  onStopPropagation,
  showSellerActions,
  refetchOrders,
  onReviewRequested,
  isOrderReviewed,
  canReviewOrder,
}: VendorGroupProps) => {
  const participant = getParticipantInfo(vendor, isSellerView);
  const referenceOrder = vendor.orders[0];
  const shouldRenderReviewAction = Boolean(
    referenceOrder &&
      isEligibleForReviewStatus(referenceOrder.status) &&
      canReviewOrder(referenceOrder)
  );
  const actionVariant = showSellerActions
    ? "seller"
    : !isSellerView
      ? "client"
      : null;
  const shouldShowActions = Boolean(actionVariant && refetchOrders);

  const header = (
    <div className="flex flex-wrap items-center gap-2">
      {participant.userId ? (
        <>
          <span className="text-gray-600">{participant.label}</span>
          <span onClick={onStopPropagation}>
            <UserRatingLink
              userId={participant.userId}
              fallbackName={participant.fallbackName}
              className="inline-flex items-center gap-2"
            />
          </span>
        </>
      ) : (
        <span className="text-gray-400 italic">{participant.missingLabel}</span>
      )}
      {!isSellerView && referenceOrder?.sellerOrderReference && (
        <span className="text-gray-600">
          — Réf. vendeur :{" "}
          <Link
            href={`/orders/${referenceOrder.id}`}
            onClick={onStopPropagation}
            className="font-semibold text-blue-700 hover:underline"
          >
            {referenceOrder.sellerOrderReference}
          </Link>
        </span>
      )}
      <span>
        — Statut : {statusLabel(vendor.status)} Total vendeur :{" "}
        {formatCurrency(formatAmount, vendor.totalAmount)}
      </span>
      {referenceOrder && shouldRenderReviewAction && (
        <span onClick={onStopPropagation}>
          {isOrderReviewed(referenceOrder.id) ? (
            <span className="inline-flex items-center rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700">
              Commande Evalué
            </span>
          ) : (
            <button
              type="button"
              onClick={() => onReviewRequested(referenceOrder)}
              className="inline-flex items-center rounded-full border border-blue-200 px-3 py-1 text-xs font-semibold text-blue-700 hover:border-blue-300 hover:text-blue-800"
            >
              {getReviewActionLabel(isSellerView)}
            </button>
          )}
        </span>
      )}
    </div>
  );

  const body = (
    <div className="border-t border-neutral-200 px-4 py-3 text-sm text-neutral-700">
      <OrderItemsList
        items={vendor.items}
        itemsSubtotal={vendor.itemsSubtotal}
        shippingTotal={vendor.shippingTotal}
        formatAmount={formatAmount}
        onStopPropagation={onStopPropagation}
      />
      {shouldShowActions && refetchOrders && actionVariant && (
        <OrderActionsBlock
          orders={vendor.orders}
          variant={actionVariant}
          refetchOrders={refetchOrders}
          onStopPropagation={onStopPropagation}
        />
      )}
    </div>
  );

  if (showAccordion) {
    return (
      <details className="rounded-md border border-neutral-200 bg-neutral-50">
        <summary className="cursor-pointer select-none px-4 py-3 text-sm font-medium text-neutral-800">
          {header}
        </summary>
        {body}
      </details>
    );
  }

  return (
    <div className="rounded-md border border-neutral-200 bg-neutral-50">
      <div className="px-4 py-3 text-sm font-medium text-neutral-800">
        {header}
      </div>
      {body}
    </div>
  );
};

export const VendorGroup = memo(VendorGroupComponent);
