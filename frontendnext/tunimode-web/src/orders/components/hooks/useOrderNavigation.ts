"use client";

import { useCardNavigation } from "@/src/hooks/useCardNavigation";

export function useOrderNavigation(orderId: number) {
  return useCardNavigation({ href: `/orders/${orderId}` });
}
