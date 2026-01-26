import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { Listing } from "@/src/models/Listing";
import { orderDetailQueryOptions, listingDetailQueryOptions } from "@/src/services/queries";
import { queryKeys } from "@/src/services/queryKeys";
import {
  extractErrorMessage,
  resolveListingErrorMessage,
} from "../domain/errors";
import { getOrderDetailPresentation } from "../domain/orderDetailPresentation";

type UseOrderDetailDataOptions = {
  orderId: number | null;
};

export const useOrderDetailData = ({ orderId }: UseOrderDetailDataOptions) => {
  const isOrderIdValid = Number.isFinite(orderId) && (orderId ?? 0) > 0;

  const orderQuery = useQuery({
    ...orderDetailQueryOptions(isOrderIdValid ? orderId : null),
    enabled: isOrderIdValid,
  });

  const orderError = orderQuery.error ? extractErrorMessage(orderQuery.error) : null;
  const order = orderQuery.data ?? null;
  const orderNotFound = !order && !orderQuery.isLoading && !orderError;

  const listingQuery = useQuery({
    ...listingDetailQueryOptions(order?.listingId ?? null),
    queryKey: queryKeys.listing(order?.listingId ?? null),
    enabled: Boolean(order?.listingId),
  });

  const listing = (listingQuery.data ?? null) as Listing | null;
  const listingError = listingQuery.error
    ? resolveListingErrorMessage(extractErrorMessage(listingQuery.error))
    : null;

  const presentation = useMemo(
    () => getOrderDetailPresentation({ order, listing }),
    [order, listing]
  );

  return {
    order,
    listing,
    orderError,
    listingError,
    isOrderLoading: orderQuery.isLoading,
    isListingLoading: listingQuery.isFetching,
    orderNotFound,
    presentation,
    refetchOrder: orderQuery.refetch,
  };
};
