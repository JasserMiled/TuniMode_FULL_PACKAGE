"use client";

import { useCallback } from "react";
import { ordersClient } from "@/src/services/ordersClient";

type OrderActionHandlers = {
  onSuccess?: () => Promise<void> | void;
  onError?: (error: unknown) => void;
};

const useOrderActions = ({ onSuccess, onError }: OrderActionHandlers = {}) => {
  const runAction = useCallback(
    async (action: () => Promise<unknown>) => {
      try {
        await action();
        if (onSuccess) {
          await onSuccess();
        }
      } catch (error) {
        if (onError) {
          onError(error);
          return;
        }
        throw error;
      }
    },
    [onError, onSuccess]
  );

  const updateSellerStatus = useCallback(
    (orderId: number, status: string) =>
      runAction(() => ordersClient.updateSellerOrderStatus(orderId, status)),
    [runAction]
  );

  const cancelOrder = useCallback(
    (orderId: number) => runAction(() => ordersClient.cancelOrder(orderId)),
    [runAction]
  );

  const confirmOrderReception = useCallback(
    (orderId: number) =>
      runAction(() => ordersClient.confirmOrderReception(orderId)),
    [runAction]
  );

  const refuseOrderReception = useCallback(
    (orderId: number) =>
      runAction(() => ordersClient.refuseOrderReception(orderId)),
    [runAction]
  );

  return {
    updateSellerStatus,
    cancelOrder,
    confirmOrderReception,
    refuseOrderReception,
  };
};

export default useOrderActions;
