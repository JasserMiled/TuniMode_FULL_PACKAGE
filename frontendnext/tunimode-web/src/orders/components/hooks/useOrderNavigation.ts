"use client";

import { useCallback, type SyntheticEvent } from "react";
import { useRouter } from "next/navigation";

export function useOrderNavigation(orderId: number) {
  const router = useRouter();

  const handleCardClick = useCallback(() => {
    router.push(`/orders/${orderId}`);
  }, [orderId, router]);

  const stopPropagation = useCallback((event: SyntheticEvent) => {
    event.stopPropagation();
  }, []);

  return {
    handleCardClick,
    stopPropagation,
  };
}
