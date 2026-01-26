import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";

import { useAuth } from "@/src/context/AuthContext";
import type { Offer } from "@/src/models/Offer";
import type { Order } from "@/src/models/Order";
import {
  clientOrdersQueryOptions,
  sellerOrdersQueryOptions,
} from "@/src/services/queries";

export const useOfferOrders = (offer: Offer | null) => {
  const { user } = useAuth();
  const isClient = user?.role === "client";
  const isSeller = user?.role === "seller";

  const clientOrdersQuery = useQuery({
    ...clientOrdersQueryOptions,
    enabled: isClient,
  });

  const sellerOrdersQuery = useQuery({
    ...sellerOrdersQueryOptions,
    enabled: isSeller,
  });

  const clientOrders = clientOrdersQuery.data ?? [];
  const sellerOrders = sellerOrdersQuery.data ?? [];
  const orders = isClient ? clientOrders : sellerOrders;

  const orderForOffer = useMemo<Order | null>(
    () => (offer ? orders.find((order) => order.offerId === offer.id) ?? null : null),
    [offer, orders]
  );

  const isOrderCreated = offer?.status === "ORDER_CREATED" || Boolean(orderForOffer);

  return {
    orderForOffer,
    isOrderCreated,
    isClient,
    isSeller,
  };
};
