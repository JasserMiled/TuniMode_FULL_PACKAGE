import { type SyntheticEvent, useCallback } from "react";
import { Order } from "@/src/models/Order";
import { useAuth } from "@/src/context/AuthContext";
import { useOrderGroups } from "../hooks/useOrderGroups";
import { useOrderReviews } from "../hooks/useOrderReviews";
import { useReviewModal } from "../hooks/useReviewModal";
import { canUserReviewOrder } from "../domain/reviewEligibility";
import { OrderGroup } from "./OrderGroup";
import { ReviewModal } from "./ReviewModal";

type Props = {
  orders: Order[];
  statusLabel: (s: string) => string;
  formatAmount: (n?: number | null) => string;
  formatOrderDate: (d?: string | null) => string;
  showSellerActions?: boolean;
  isSellerView?: boolean;
  showAccordion?: boolean;
  refetchOrders?: () => Promise<any>;
};

export function OrdersList({
  orders,
  statusLabel,
  formatAmount,
  formatOrderDate,
  showSellerActions = false,
  isSellerView = false,
  showAccordion = true,
  refetchOrders,
}: Props) {
  const { user } = useAuth();
  const groupedOrders = useOrderGroups(orders, isSellerView);
  const stopPropagation = (event: SyntheticEvent) => event.stopPropagation();
  const { isOrderReviewed, markOrderReviewed } = useOrderReviews({
    orders,
    userId: user?.id,
  });
  const {
    reviewModalOrder,
    reviewRating,
    reviewComment,
    isSubmittingReview,
    reviewError,
    openReviewModal,
    closeReviewModal,
    submitReview,
    setReviewRating,
    setReviewComment,
  } = useReviewModal({ userId: user?.id, onReviewed: markOrderReviewed });

  const canReviewOrder = useCallback(
    (order: Order) => canUserReviewOrder(order, user?.id),
    [user?.id]
  );

  return (
    <div className="space-y-4">
      {groupedOrders.map((orderGroup) => (
        <OrderGroup
          key={orderGroup.id}
          orderGroup={orderGroup}
          isSellerView={isSellerView}
          showAccordion={showAccordion}
          statusLabel={statusLabel}
          formatAmount={formatAmount}
          formatOrderDate={formatOrderDate}
          showSellerActions={showSellerActions}
          refetchOrders={refetchOrders}
          onStopPropagation={stopPropagation}
          onReviewRequested={openReviewModal}
          isOrderReviewed={isOrderReviewed}
          canReviewOrder={canReviewOrder}
        />
      ))}
      <ReviewModal
        order={reviewModalOrder}
        isSellerView={isSellerView}
        reviewRating={reviewRating}
        reviewComment={reviewComment}
        reviewError={reviewError}
        isSubmitting={isSubmittingReview}
        onClose={closeReviewModal}
        onSubmit={submitReview}
        onRatingChange={setReviewRating}
        onCommentChange={setReviewComment}
      />
    </div>
  );
}
