import { useQuery } from "@tanstack/react-query";
import { userListingsQueryOptions } from "@/src/services/queries";
import { queryKeys } from "@/src/services/queryKeys";
import { Listing } from "@/src/models/Listing";

export const useSellerOtherListings = (
  sellerId: number | null,
  excludeListingId: number | null
) => {
  const query = useQuery<Listing[]>({
    ...userListingsQueryOptions(sellerId),
    queryKey: queryKeys.userListings(sellerId, { scope: "listing-detail" }),
    enabled: Boolean(sellerId),
    select: (data) =>
      data.filter((item) => item.id !== (excludeListingId ?? undefined)),
  });

  return {
    listings: query.data ?? [],
    isLoading: query.isLoading,
    error: query.error,
  };
};
