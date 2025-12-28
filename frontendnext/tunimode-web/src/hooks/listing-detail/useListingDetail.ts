import { useQuery } from "@tanstack/react-query";
import { listingDetailQueryOptions } from "@/src/services/queries";
import { Listing } from "@/src/models/Listing";

export const useListingDetail = (listingId: number | null) => {
  const query = useQuery(listingDetailQueryOptions(listingId));

  return {
    listing: query.data as Listing | undefined,
    isLoading: query.isLoading,
    error: query.error,
    refetch: query.refetch,
  };
};
