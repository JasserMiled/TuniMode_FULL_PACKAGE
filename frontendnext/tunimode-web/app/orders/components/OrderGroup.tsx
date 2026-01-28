import Link from "next/link";
import { Order } from "@/src/models/Order";
import { OrderGroup as OrderGroupType } from "../domain/orderGroups";
import { VendorGroup } from "./VendorGroup";
import { type SyntheticEvent, memo, useState } from "react";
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
) => `${formatAmount(value)} DT`;

/* ---------- Chevron icon ---------- */
const Chevron = () => (
  <svg
    className="h-4 w-4 transition-transform duration-200 group-open:rotate-90"
    viewBox="0 0 20 20"
    fill="currentColor"
  >
    <path
      fillRule="evenodd"
      d="M6.293 7.293a1 1 0 011.414 0L10 9.586l2.293-2.293a1 1 0 011.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z"
      clipRule="evenodd"
    />
  </svg>
);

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
	const [isOpen, setIsOpen] = useState(false);
const header = (
  <div className="w-full">
    {/* MOBILE (< sm) */}
{/* MOBILE (< sm) */}
<div className="sm:hidden text-sm">
  <div className="grid grid-cols-[auto_1fr] gap-x-2 gap-y-2">
    {/* Ligne 1 — chevron */}
    <div className="pt-0.5">
      <Chevron />
    </div>

    {/* Ligne 1 — Commande */}
    <div className="break-all">
      <span className="font-normal">Commande : </span>
      <Link
        href={`/orders/reference/${encodeURIComponent(orderGroup.reference)}`}
        onClick={onStopPropagation}
      >
        <span className="font-semibold hover:shadow-[0_1px_0_0_currentColor]">
          {orderGroup.reference}
        </span>
      </Link>
    </div>

    {/* Ligne 2 — espace chevron */}
    <div />

    {/* Ligne 2 — Date + Total */}
<div className="flex items-center gap-4 text-neutral-600">
  <span className="font-normal">
    {formatOrderDate(orderGroup.createdAt)}
  </span>

  <span className="whitespace-nowrap">
    <span className="font-normal">Total commande : </span>
    <span className="font-bold text-neutral-900">
      {formatCurrency(formatAmount, orderGroup.totalAmount)}
    </span>
  </span>
</div>
  </div>
</div>



    {/* DESKTOP (>=sm) : ton layout actuel */}
    <div className="hidden sm:flex sm:items-center sm:justify-between">
      <div className="flex items-center gap-2">
        <Chevron />

        <span>
          Commande :{" "}
          <Link
            href={`/orders/reference/${encodeURIComponent(orderGroup.reference)}`}
            onClick={onStopPropagation}
          >
            <span
              className="
                font-semibold
                inline-block
                text-inherit
                hover:shadow-[0_1px_0_0_currentColor]
              "
            >
              {orderGroup.reference}
            </span>
          </Link>{" "}
          <span className="font-normal">
            — {formatOrderDate(orderGroup.createdAt)}
          </span>
        </span>
      </div>

      <span className="font-bold whitespace-nowrap">
        Total commande : {formatCurrency(formatAmount, orderGroup.totalAmount)}
      </span>
    </div>
  </div>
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
		  parentOpen={isOpen}  
        />
      ))}
    </div>
  );

  if (showAccordion) {
    return (
<details
  open={isOpen}
  onToggle={(e) => {
    if (e.target !== e.currentTarget) return;
    setIsOpen((e.target as HTMLDetailsElement).open);
  }}
  className="group rounded-lg border border-neutral-200 bg-white shadow-sm"
>

        <summary className="flex items-center justify-between cursor-pointer select-none px-4 py-3 text-sm font-semibold text-neutral-800 list-none">
          {header}
        </summary>
        {body}
      </details>
    );
  }

  return (
    <div className="rounded-lg border border-neutral-200 bg-white shadow-sm">
      <div className="flex items-center justify-between px-4 py-3 text-sm font-semibold text-neutral-800">
        {header}
      </div>
      {body}
    </div>
  );
};

export const OrderGroup = memo(OrderGroupComponent);
