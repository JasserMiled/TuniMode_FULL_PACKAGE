"use client";

import { useCallback, type SyntheticEvent } from "react";
import { useRouter } from "next/navigation";

type UseCardNavigationParams = {
  href: string;
};

export function useCardNavigation({ href }: UseCardNavigationParams) {
  const router = useRouter();

  const handleCardClick = useCallback(() => {
    router.push(href);
  }, [href, router]);

  const stopPropagation = useCallback((event: SyntheticEvent) => {
    event.stopPropagation();
  }, []);

  return {
    handleCardClick,
    stopPropagation,
  };
}
