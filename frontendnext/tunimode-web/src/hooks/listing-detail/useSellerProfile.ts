import { useQuery } from "@tanstack/react-query";
import { userProfileQueryOptions } from "@/src/services/queries";
import { User } from "@/src/models/User";

export const useSellerProfile = (userId: number | null) => {
  const query = useQuery(userProfileQueryOptions(userId));

  return {
    seller: query.data as User | undefined,
    isLoading: query.isLoading,
    error: query.error,
  };
};
