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
  const [deliveries, setDeliveries] = useState<Record<number, DeliveryState>>(
    {}
  );

  const update = useCallback(
    (sellerId: number, partial: Partial<DeliveryState>) => {
      setDeliveries((prev) => {
        const current = prev[sellerId] ?? emptyDeliveryState;
        return {
          ...prev,
          [sellerId]: {
            ...current,
            ...partial,
          },
        };
      });
    },
    []
  );

  const get = useCallback(
    (sellerId: number): DeliveryState => {
      return deliveries[sellerId] ?? emptyDeliveryState;
    },
    [deliveries]
  );

  const getError = useCallback(
    (sellerId: number) => {
      const delivery = get(sellerId);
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
