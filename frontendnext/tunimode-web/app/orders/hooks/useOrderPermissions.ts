import { useMemo } from "react";
import { Order } from "@/src/models/Order";
import { Review } from "@/src/models/Review";
import { normalizeOrderStatus, canEvaluateOrderReview } from "../domain/reviewRules";

type UseOrderPermissionsOptions = {
  order: Order | null;
  userId?: number | null;
  userRole?: string | null;
  reviews: Review[];
};

export const useOrderPermissions = ({
  order,
  userId,
  userRole,
  reviews,
}: UseOrderPermissionsOptions) => {
  const normalizedStatus = useMemo(
    () => (order ? normalizeOrderStatus(order.status) : null),
    [order]
  );

  const canEvaluate = useMemo(
    () => canEvaluateOrderReview(order, userId),
    [order, userId]
  );

  const hasLeftReview = useMemo(
    () => Boolean(userId && reviews.some((review) => review.reviewerId === userId)),
    [reviews, userId]
  );

  const showSellerActions = userRole === "seller";
  const showClientActions = userRole === "client";

  return {
    normalizedStatus,
    canEvaluate,
    hasLeftReview,
    showSellerActions,
    showClientActions,
  };
};
