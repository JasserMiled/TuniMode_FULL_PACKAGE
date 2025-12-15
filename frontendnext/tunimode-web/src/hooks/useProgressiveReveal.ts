import { useEffect, useMemo, useState } from "react";

export interface ProgressiveRevealOptions {
  /** Number of items initially visible */
  initialCount: number;

  /** Number of items added on each reveal */
  step: number;

  /** Maximum number of items that can be shown (optional) */
  maxCount?: number;

  /** Reset visible count when items reference changes */
  resetOnChange?: boolean;
}

export function useProgressiveReveal<T>(
  items: T[],
  {
    initialCount,
    step,
    maxCount,
    resetOnChange = true,
  }: ProgressiveRevealOptions
) {
  const [visibleCount, setVisibleCount] = useState(initialCount);

  // 🔄 Reset when data changes (filters, search, new fetch...)
  useEffect(() => {
    if (resetOnChange) {
      setVisibleCount(initialCount);
    }
  }, [items, initialCount, resetOnChange]);

  const visibleItems = useMemo(() => {
    if (maxCount !== undefined) {
      return items.slice(0, Math.min(visibleCount, maxCount));
    }
    return items.slice(0, visibleCount);
  }, [items, visibleCount, maxCount]);

  const canRevealMore =
    visibleItems.length < items.length &&
    (maxCount === undefined || visibleItems.length < maxCount);

  const revealMore = () => {
    setVisibleCount((prev) => {
      const next = prev + step;
      return maxCount !== undefined
        ? Math.min(next, maxCount)
        : next;
    });
  };

  const reset = () => {
    setVisibleCount(initialCount);
  };

  return {
    visibleItems,
    visibleCount,
    canRevealMore,
    revealMore,
    reset,
  };
}
