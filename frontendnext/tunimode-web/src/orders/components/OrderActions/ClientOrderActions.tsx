"use client";

import { memo, useCallback, type MouseEvent, type SyntheticEvent } from "react";
import type { Order } from "@/src/models/Order";
import useOrderActions from "@/src/hooks/useOrderActions";
import { getVisibleActions } from "../domain/orderWorkflow";
import OrderActionButton from "./OrderActionButton";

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
    (
      actionId: string,
      event: MouseEvent<HTMLButtonElement>
    ) => {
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
      className="mt-3 flex flex-wrap gap-2 justify-center"
      onClick={onStopPropagation}
    >
      {actions.map((action) => (
        <OrderActionButton
          key={action.id}
          label={action.label}
          variant={action.variant}
          onClick={(event) => handleAction(action.id, event)}
        />
      ))}
    </div>
  );
});

export default ClientOrderActions;
