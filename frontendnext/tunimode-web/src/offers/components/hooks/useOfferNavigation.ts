"use client";

import { useCardNavigation } from "@/src/hooks/useCardNavigation";

type UseOfferNavigationParams = {
  offerId: number;
};

export function useOfferNavigation({ offerId }: UseOfferNavigationParams) {
  return useCardNavigation({ href: `/offers/${offerId}` });
}
