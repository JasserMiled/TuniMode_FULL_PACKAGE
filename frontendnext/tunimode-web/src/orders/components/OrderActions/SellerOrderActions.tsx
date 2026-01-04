"use client";

import { memo, useCallback, type MouseEvent, type SyntheticEvent } from "react";
import Button from "@/src/components/Button";
import type { Order } from "@/src/models/Order";
import useOrderActions from "@/src/hooks/useOrderActions";
import { getVisibleActions } from "../domain/orderWorkflow";

type ButtonVariant = "primary" | "secondary" | "success" | "warning" | "error";

const resolveButtonVariant = (
  variant: "primary" | "danger" | "secondary" | "success"
): ButtonVariant => (variant === "danger" ? "error" : variant);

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
    (nextStatus: string, event: MouseEvent<HTMLButtonElement>) => {
      event.stopPropagation();
      updateSellerStatus(order.id, nextStatus);
    },
    [order.id, updateSellerStatus]
  );

  if (actions.length === 0) {
    return null;
  }

  return (
    <div
      onClick={onStopPropagation}
      className="mt-3 flex justify-end"
    >
      {/* COLONNE DE BOUTONS À DROITE */}
      <div className="flex flex-col gap-2 items-end">
        {actions.map((action) => (
          <Button
            key={action.id}
            size="sm"
            variant={resolveButtonVariant(action.variant)}
            onClick={(event) => handleAction(action.nextStatus, event)}
            className="w-48"
          >
            {action.label}
          </Button>
        ))}
      </div>
    </div>
  );
});

export default SellerOrderActions;
