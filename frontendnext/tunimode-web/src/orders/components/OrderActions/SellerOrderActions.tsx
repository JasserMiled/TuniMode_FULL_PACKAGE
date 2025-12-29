"use client";

import { memo, useCallback, type MouseEvent, type SyntheticEvent } from "react";
import Button from "@/src/components/Button";
import type { Order } from "@/src/models/Order";
import useOrderActions from "@/src/hooks/useOrderActions";
import { getVisibleActions } from "../domain/orderWorkflow";

type ButtonVariant = "primary" | "secondary" | "success" | "warning" | "error";

const resolveButtonVariant = (variant: "primary" | "danger" | "secondary") =>
  (variant === "danger" ? "error" : variant) as ButtonVariant;

type Props = {
  order: Order;
  onStopPropagation: (event: SyntheticEvent) => void;
  refetchOrders: () => Promise<any>;
};

const SellerOrderActions = memo(function SellerOrderActions({
  order,
  onStopPropagation,
  refetchOrders,
}: Props) {
  const { updateSellerStatus } = useOrderActions({
    onSuccess: refetchOrders,
  });
  const actions = getVisibleActions(order, "seller");

  const handleAction = useCallback(
    (
      nextStatus: string,
      event: MouseEvent<HTMLButtonElement>
    ) => {
      event.stopPropagation();
      updateSellerStatus(order.id, nextStatus);
    },
    [order.id, updateSellerStatus]
  );

  if (actions.length === 0) {
    return null;
  }

  return (
    <div className="mt-3 flex flex-wrap gap-2" onClick={onStopPropagation}>
      {actions.map((action) => (
        <Button
          key={action.id}
          size="sm"
          variant={resolveButtonVariant(action.variant)}
          onClick={(event) => handleAction(action.nextStatus, event)}
        >
          {action.label}
        </Button>
      ))}
    </div>
  );
});

export default SellerOrderActions;
