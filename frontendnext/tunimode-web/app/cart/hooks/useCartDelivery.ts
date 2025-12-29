"use client";

import { useCallback, useMemo, useState } from "react";
import { DeliveryMode, getDeliveryError } from "../domain/delivery";

export type DeliveryState = {
  mode: DeliveryMode;
  address: string;
  phone: string;
};

const emptyDeliveryState: DeliveryState = {
  mode: "",
  address: "",
  phone: "",
};

export const useCartDelivery = () => {
  const [deliveries, setDeliveries] = useState<
    Record<number, DeliveryState>
  >({});

  const update = useCallback(
    (variantId: number, partial: Partial<DeliveryState>) => {
      setDeliveries((prev) => {
        const current = prev[variantId] ?? emptyDeliveryState;
        return {
          ...prev,
          [variantId]: {
            ...current,
            ...partial,
          },
        };
      });
    },
    []
  );

  const get = useCallback(
    (variantId: number): DeliveryState => {
      return deliveries[variantId] ?? emptyDeliveryState;
    },
    [deliveries]
  );

  const getError = useCallback(
    (variantId: number) => {
      const delivery = get(variantId);
      return getDeliveryError(delivery);
    },
    [get]
  );

  const summary = useMemo(() => {
    const deliveryModes: Record<number, DeliveryMode> = {};
    const deliveryAddresses: Record<number, string> = {};
    const deliveryPhones: Record<number, string> = {};

    Object.entries(deliveries).forEach(([key, value]) => {
      const variantId = Number(key);
      deliveryModes[variantId] = value.mode;
      deliveryAddresses[variantId] = value.address;
      deliveryPhones[variantId] = value.phone;
    });

    return {
      deliveryModes,
      deliveryAddresses,
      deliveryPhones,
    };
  }, [deliveries]);

  return useMemo(
    () => ({
      deliveries,
      update,
      get,
      getError,
      summary,
    }),
    [deliveries, update, get, getError, summary]
  );
};
