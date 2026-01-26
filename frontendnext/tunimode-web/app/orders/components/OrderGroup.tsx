import { type SyntheticEvent, memo } from "react";
import Link from "next/link";
import { Order } from "@/src/models/Order";
import { OrderGroup as OrderGroupType } from "../domain/orderGroups";
import { VendorGroup } from "./VendorGroup";

type OrderGroupProps = {
  orderGroup: OrderGroupType;
  isSellerView: boolean;
  showAccordion: boolean;
  statusLabel: (s: string) => string;
  formatAmount: (n?: number | null) => string;
  formatOrderDate: (d?: string | null) => string;
  showSellerActions?: boolean;
  refetchOrders?: () => Promise<any>;
  onStopPropagation: (event: SyntheticEvent) => void;
  onReviewRequested: (order: Order) => void;
  isOrderReviewed: (orderId: number) => boolean;
  canReviewOrder: (order: Order) => boolean;
};

const formatCurrency = (
  formatAmount: OrderGroupProps["formatAmount"],
  value: number
) => `${formatAmount(value)} €`;

const OrderGroupComponent = ({
  orderGroup,
  isSellerView,
  showAccordion,
  statusLabel,
  formatAmount,
  formatOrderDate,
  showSellerActions,
  refetchOrders,
  onStopPropagation,
  onReviewRequested,
  isOrderReviewed,
  canReviewOrder,
}: OrderGroupProps) => {
  const header = (
    <span className="flex flex-wrap items-center gap-2">
      <span>
        Commande #
        {!isSellerView ? (
          <Link
            href={`/orders/reference/${encodeURIComponent(orderGroup.reference)}`}
            onClick={onStopPropagation}
            className="font-semibold text-blue-700 hover:underline"
          >
            {orderGroup.reference}
          </Link>
        ) : (
          <span>{orderGroup.reference}</span>
        )}{" "}
        — Date : {formatOrderDate(orderGroup.createdAt)} TOTAL :{" "}
        {formatCurrency(formatAmount, orderGroup.totalAmount)}
      </span>
    </span>
  );

  const body = (
    <div className="border-t border-neutral-100 px-4 py-3 space-y-3">
      {orderGroup.vendors.map((vendor) => (
        <VendorGroup
          key={vendor.id}
          vendor={vendor}
          isSellerView={isSellerView}
          showAccordion={showAccordion}
          statusLabel={statusLabel}
          formatAmount={formatAmount}
          onStopPropagation={onStopPropagation}
          showSellerActions={showSellerActions}
          refetchOrders={refetchOrders}
          onReviewRequested={onReviewRequested}
          isOrderReviewed={isOrderReviewed}
          canReviewOrder={canReviewOrder}
        />
      ))}
    </div>
  );

  if (showAccordion) {
    return (
      <details className="rounded-lg border border-neutral-200 bg-white shadow-sm">
        <summary className="cursor-pointer select-none px-4 py-3 text-sm font-semibold text-neutral-800">
          {header}
        </summary>
        {body}
      </details>
    );
  }

  return (
    <div className="rounded-lg border border-neutral-200 bg-white shadow-sm">
      <div className="px-4 py-3 text-sm font-semibold text-neutral-800">
        {header}
      </div>
      {body}
    </div>
  );
};

export const OrderGroup = memo(OrderGroupComponent);
