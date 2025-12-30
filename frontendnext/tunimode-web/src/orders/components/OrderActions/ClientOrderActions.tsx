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

const ClientOrderActions = memo(function ClientOrderActions({
  order,
  onStopPropagation,
  refetchOrders,
}: Props) {
  const { cancelOrder, confirmOrderReception, refuseOrderReception } =
    useOrderActions({
      onSuccess: refetchOrders,
    });

  const actions = getVisibleActions(order, "client");

  const handleAction = useCallback(
    (actionId: string, event: MouseEvent<HTMLButtonElement>) => {
      event.stopPropagation();
      switch (actionId) {
        case "cancel":
          cancelOrder(order.id);
          break;
        case "confirm_reception":
          confirmOrderReception(order.id);
          break;
        case "refuse_reception":
          refuseOrderReception(order.id);
          break;
        default:
          break;
      }
    },
    [cancelOrder, confirmOrderReception, order.id, refuseOrderReception]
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
            onClick={(event) => handleAction(action.id, event)}
            className="w-48"
          >
            {action.label}
          </Button>
        ))}
      </div>
    </div>
  );
});

export default ClientOrderActions;
