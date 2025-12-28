"use client";

import { useQuery } from "@tanstack/react-query";
import { userProfileQueryOptions } from "@/src/services/queries";
import type { User } from "@/src/models/User";

interface UseUserProfileResult {
  user?: User;
  isLoading: boolean;
  errorMessage: string | null;
}

export function useUserProfile(userId: number | null): UseUserProfileResult {
  const { data, error, isLoading } = useQuery(userProfileQueryOptions(userId));

  const errorMessage = error instanceof Error ? error.message : null;

  return {
    user: data,
    isLoading,
    errorMessage,
  };
}
