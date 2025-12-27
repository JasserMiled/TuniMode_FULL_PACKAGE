import { useQuery } from "@tanstack/react-query";
import { User } from "@/src/models/User";

import {
  sellerOrdersQueryOptions,
  clientOrdersQueryOptions,
  offersQueryOptions,
} from "@/src/services/queries";

export function useOrdersData(user: User | null) {
  const isSeller = user?.role === "seller";
  const isClient = user?.role === "client";

  const sellerOrdersQuery = useQuery({
    ...sellerOrdersQueryOptions,
    enabled: isSeller,
  });

  const clientOrdersQuery = useQuery({
    ...clientOrdersQueryOptions,
    enabled: isClient,
  });

  const offersQuery = useQuery({
    ...offersQueryOptions,
    enabled: isSeller || isClient,
  });

  return {
    sellerOrders: sellerOrdersQuery.data ?? [],
    clientOrders: clientOrdersQuery.data ?? [],
    offers: offersQuery.data ?? [],
    refetchOrders: () =>
      Promise.all([
        isSeller && sellerOrdersQuery.refetch(),
        isClient && clientOrdersQuery.refetch(),
      ]),
    refetchOffers: offersQuery.refetch,
  };
}
