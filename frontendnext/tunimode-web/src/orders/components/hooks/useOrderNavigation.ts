"use client";

import { useCardNavigation } from "@/hooks/useCardNavigation";

export function useOrderNavigation(orderId: number) {
  return useCardNavigation({ href: `/orders/${orderId}` });
}
