"use client";

import { useCallback } from "react";
import type { MouseEvent } from "react";
import { useRouter } from "next/navigation";

type UseOfferNavigationParams = {
  offerId: number;
};

export function useOfferNavigation({ offerId }: UseOfferNavigationParams) {
  const router = useRouter();

  const handleCardClick = useCallback(() => {
    router.push(`/offers/${offerId}`);
  }, [offerId, router]);

  const stopPropagation = useCallback(
    (event: MouseEvent<HTMLElement>) => {
      event.stopPropagation();
    },
    []
  );

  return {
    handleCardClick,
    stopPropagation,
  };
}
