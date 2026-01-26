"use client";

import { type SyntheticEvent } from "react";
import { useParams } from "next/navigation";
import { Protected } from "@/src/components/app/Protected";
import { useAuth } from "@/src/context/AuthContext";
import AppHeader from "@/src/components/AppHeader";
import { getReviewActionLabel } from "../domain/reviewRules";
import { OrderActionsPanel } from "../components/OrderActionsPanel";
import { OrderItemsCard } from "../components/OrderItemsCard";
import { OrderSummary } from "../components/OrderSummary";
import { ReviewSection } from "../components/ReviewSection";
import { useOrderDetailData } from "../hooks/useOrderDetailData";
import { useOrderPermissions } from "../hooks/useOrderPermissions";
import { useOrderReviews } from "../hooks/useOrderReviews";

export default function OrderDetailPage() {
  const params = useParams<{ id: string }>();
  const { user } = useAuth();

  const orderId = Number(params?.id);
  const {
    order,
    listing,
    orderError,
    isOrderLoading,
    orderNotFound,
    listingError,
    isListingLoading,
    presentation,
    refetchOrder,
  } = useOrderDetailData({ orderId: Number.isFinite(orderId) ? orderId : null });

  const {
    reviews,
    reviewsError,
    reviewRating,
    reviewComment,
    showReviewForm,
    isSubmittingReview,
    setReviewRating,
    setReviewComment,
    setShowReviewForm,
    submitReview,
    refetchReviews,
  } = useOrderReviews({
    orderId: order?.id ?? null,
    userId: user?.id,
    enabled: Boolean(order?.id),
  });

  const { canEvaluate, hasLeftReview, showSellerActions, showClientActions } =
    useOrderPermissions({
      order,
      userId: user?.id,
      userRole: user?.role,
      reviews,
    });

  const refetchOrderData = () =>
    Promise.all([refetchOrder(), refetchReviews()]).then(() => undefined);

  const stopPropagation = (event: SyntheticEvent) => event.stopPropagation();

  const sellerRating = listing?.sellerRating ?? 0;
  const reviewActionLabel = getReviewActionLabel(user?.role);

  return (
    <Protected>
      <main className="min-h-screen bg-background text-foreground">
        <AppHeader />

        <div className="mx-auto max-w-5xl space-y-4 px-4 py-8">
          {orderError && <p className="text-red-600">{orderError}</p>}
          {isOrderLoading && <p>Chargement...</p>}
          {orderNotFound && <p className="text-red-600">Commande introuvable</p>}

          {order && (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              <div className="md:col-span-1">
                <OrderItemsCard
                  items={presentation.orderItems}
                  itemsTotalQuantity={presentation.itemsTotalQuantity}
                  listing={listing}
                  listingError={listingError}
                  isListingLoading={isListingLoading}
                />
              </div>

              <div className="md:col-span-2">
                <OrderSummary
                  order={order}
                  isOfferOrder={presentation.isOfferOrder}
                  metaInfoProps={{
                    userRole: user?.role,
                    sellerUserId: presentation.sellerUserId,
                    safeSellerName: presentation.safeSellerName,
                    sellerReviewsCount: presentation.sellerReviewsCount,
                    sellerRating,
                    safeOrderReference: presentation.safeOrderReference,
                    safeListingReference: presentation.safeListingReference,
                    formattedOrderDate: presentation.formattedOrderDate,
                    isOfferOrder: presentation.isOfferOrder,
                    referenceTotal: presentation.referenceTotal,
                    proposedTotal: presentation.proposedTotal,
                    totalAmount: order.totalAmount,
                    itemsTotalQuantity: presentation.itemsTotalQuantity,
                    receptionMode: order.receptionMode,
                    hasMultipleItems: presentation.hasMultipleItems,
                    safeOrderColor: presentation.safeOrderColor,
                    safeOrderSize: presentation.safeOrderSize,
                  }}
                  actions={
                    <OrderActionsPanel
                      order={order}
                      showSellerActions={showSellerActions}
                      showClientActions={showClientActions}
                      onRefetch={refetchOrderData}
                      onStopPropagation={stopPropagation}
                    />
                  }
                >
                  <ReviewSection
                    canEvaluate={canEvaluate}
                    hasLeftReview={hasLeftReview}
                    showReviewForm={showReviewForm}
                    reviewActionLabel={reviewActionLabel}
                    reviewsError={reviewsError}
                    reviews={reviews}
                    reviewRating={reviewRating}
                    reviewComment={reviewComment}
                    isSubmittingReview={isSubmittingReview}
                    onToggleForm={() => setShowReviewForm((prev) => !prev)}
                    onCancelForm={() => setShowReviewForm(false)}
                    onSubmitReview={submitReview}
                    onRatingChange={setReviewRating}
                    onCommentChange={setReviewComment}
                  />
                </OrderSummary>
              </div>
            </div>
          )}
        </div>
      </main>
    </Protected>
  );
}
