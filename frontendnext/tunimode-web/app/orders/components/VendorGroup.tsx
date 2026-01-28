import { type SyntheticEvent, memo, useEffect, useState } from "react";
import Link from "next/link";
import UserRatingLink from "@/src/components/UserRatingLink";
import { Order } from "@/src/models/Order";
import { getParticipantInfo } from "../domain/participants";
import { isEligibleForReviewStatus } from "../domain/reviewEligibility";
import { VendorGroup as VendorGroupType } from "../domain/orderGroups";
import { OrderActionsBlock } from "./OrderActionsBlock";
import { OrderItemsList } from "./OrderItemsList";

/* ---------- Types ---------- */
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
  parentOpen?: boolean;
};

const formatCurrency = (
  formatAmount: VendorGroupProps["formatAmount"],
  value: number
) => `${formatAmount(value)} €`;

const getReviewActionLabel = (isSellerView: boolean) =>
  isSellerView ? "Évaluer client" : "Évaluer vendeur";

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
const StatusBadge = ({ label }: { label: string }) => (
  <span className="rounded-full border border-neutral-300 bg-neutral-100 px-3 py-1 text-xs font-semibold text-neutral-700 whitespace-nowrap">
    {label}
  </span>
);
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
  parentOpen,
}: VendorGroupProps) => {
  const participant = getParticipantInfo(vendor, isSellerView);
  const referenceOrder = vendor.orders[0];

  const [isOpen, setIsOpen] = useState(false);
  const [hasAutoOpened, setHasAutoOpened] = useState(false);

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

  useEffect(() => {
    if (parentOpen && !hasAutoOpened) {
      setIsOpen(true);
      setHasAutoOpened(true);
    }
  }, [parentOpen, hasAutoOpened]);

  /* ---------- HEADER ---------- */
  const header = (
    <>
  {/* ================= MOBILE (< sm) ================= */}
<div className="sm:hidden text-sm">

  {/* ---------- SELLER : 1 ligne (Client + Status + Review) ---------- */}
  {isSellerView && (
    <div className="grid grid-cols-[16px_1fr] gap-2 text-neutral-600">
      <span /> {/* placeholder chevron */}

      <div className="flex items-center justify-between gap-2">
        {/* Client */}
        {participant.userId ? (
          <div
            onClick={onStopPropagation}
            className="font-semibold text-neutral-900 flex items-center gap-2"
          >
            <UserRatingLink
              userId={participant.userId}
              fallbackName={participant.fallbackName}
            />
          </div>
        ) : (
          <span className="italic text-gray-400">
            {participant.missingLabel}
          </span>
        )}

{referenceOrder &&
  shouldRenderReviewAction &&
  !isOrderReviewed(referenceOrder.id) && (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        onReviewRequested(referenceOrder);
      }}
      className="rounded-md border border-blue-200 px-3 py-1 text-xs font-semibold text-blue-700 hover:border-blue-300"
    >
      {getReviewActionLabel(isSellerView)}
    </button>
  )}

{referenceOrder && isOrderReviewed(referenceOrder.id) && (
  <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700">
    Evaluée
  </span>
)}


      </div>
    </div>
  )}

  {/* ---------- BUYER : multi-lignes ---------- */}
  {!isSellerView && (
    <div className="space-y-2">

      {/* Ligne 1 — Réf vendeur */}
      {referenceOrder?.sellerOrderReference && (
        <div className="grid grid-cols-[16px_1fr] gap-2 font-semibold break-all">
          <Chevron />
          <Link
            href={`/orders/${referenceOrder.id}`}
            onClick={onStopPropagation}
            className="hover:shadow-[0_1px_0_0_currentColor]"
          >
            {referenceOrder.sellerOrderReference}
          </Link>
        </div>
      )}

      {/* Ligne 2 — Status + Total */}
      <div className="grid grid-cols-[16px_1fr] gap-2 text-neutral-600">
        <span />
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 whitespace-nowrap">
  <StatusBadge label={statusLabel(vendor.status)} />

  {referenceOrder && isOrderReviewed(referenceOrder.id) && (
    <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700">
      Commande évaluée
    </span>
  )}
</div>
          <span className="font-bold text-neutral-900 whitespace-nowrap">
            Tot. vendeur : {formatCurrency(formatAmount, vendor.totalAmount)}
          </span>
        </div>
      </div>

      {/* Ligne 3 — Client / Vendeur */}
     {/* Ligne 3 — Client / Vendeur + Review */}
<div className="grid grid-cols-[16px_1fr] gap-2">
  <span />

  {participant.userId ? (
    <div
      onClick={onStopPropagation}
      className="flex items-center gap-2 font-semibold flex-wrap"
    >
      <UserRatingLink
        userId={participant.userId}
        fallbackName={participant.fallbackName}
      />

      {referenceOrder &&
        shouldRenderReviewAction &&
        !isOrderReviewed(referenceOrder.id) && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onReviewRequested(referenceOrder);
            }}
            className="rounded-md border border-blue-200 px-3 py-1 text-xs font-semibold text-blue-700 hover:border-blue-300"
          >
            {getReviewActionLabel(isSellerView)}
          </button>
        )}

      {referenceOrder && isOrderReviewed(referenceOrder.id) && (
        <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700">
          Commande évaluée
        </span>
      )}
    </div>
  ) : (
    <div className="italic text-gray-400">
      {participant.missingLabel}
    </div>
  )}
</div>

    </div>
  )}
</div>

      {/* ================= DESKTOP (>= sm) ================= */}
      <div className="hidden sm:flex items-center w-full gap-2">
        <div className="flex items-center gap-2">
          <Chevron />

          {participant.userId ? (
            <span
              onClick={onStopPropagation}
              className="inline-flex items-center gap-2"
            >
              <UserRatingLink
                userId={participant.userId}
                fallbackName={participant.fallbackName}
              />

              {referenceOrder &&
                shouldRenderReviewAction &&
                !isOrderReviewed(referenceOrder.id) && (
                  <button
                    type="button"
                    onClick={() => onReviewRequested(referenceOrder)}
                    className="rounded-md border border-blue-200 px-3 py-1 text-xs font-semibold text-blue-700 hover:border-blue-300"
                  >
                    {getReviewActionLabel(isSellerView)}
                  </button>
                )}

              {referenceOrder && isOrderReviewed(referenceOrder.id) && (
                <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700">
                  Commande évaluée
                </span>
              )}
            </span>
          ) : (
            <span className="italic text-gray-400">
              {participant.missingLabel}
            </span>
          )}

          {!isSellerView && referenceOrder?.sellerOrderReference && (
            <span className="text-gray-600">
              Réf. vendeur :{" "}
              <Link
                href={`/orders/${referenceOrder.id}`}
                onClick={onStopPropagation}
              >
                <span className="font-semibold hover:shadow-[0_1px_0_0_currentColor]">
                  {referenceOrder.sellerOrderReference}
                </span>
              </Link>
            </span>
          )}
        </div>

        <div className="ml-auto flex items-center gap-4 whitespace-nowrap">
          <span className="text-gray-600">
            <div className="flex items-center gap-2 whitespace-nowrap">
  <StatusBadge label={statusLabel(vendor.status)} />


</div>

          </span>

          {!isSellerView && (
            <span className="font-bold">
              Tot. vendeur : {formatCurrency(formatAmount, vendor.totalAmount)}
            </span>
          )}
        </div>
      </div>
    </>
  );

  /* ---------- BODY ---------- */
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

  /* ---------- RENDER ---------- */
  if (showAccordion) {
    return (
      <details
        open={isOpen}
        onToggle={(e) =>
          setIsOpen((e.target as HTMLDetailsElement).open)
        }
        className="group rounded-md border border-neutral-200 bg-white shadow-sm"
      >
        <summary className="cursor-pointer select-none px-4 py-3 text-sm font-medium text-neutral-800 list-none">
          {header}
        </summary>
        {body}
      </details>
    );
  }

  return (
    <div className="rounded-md border border-neutral-200 bg-white shadow-sm">
      <div className="px-4 py-3 text-sm font-medium text-neutral-800">
        {header}
      </div>
      {body}
    </div>
  );
};

export const VendorGroup = memo(VendorGroupComponent);
