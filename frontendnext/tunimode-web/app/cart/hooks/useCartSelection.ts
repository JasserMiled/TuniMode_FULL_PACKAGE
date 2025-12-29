"use client";

import { useCallback, useMemo, useState } from "react";

export const useCartSelection = () => {
  const [selectedVariantIds, setSelectedVariantIds] = useState<number[]>([]);

  const toggle = useCallback((variantId: number) => {
    setSelectedVariantIds((prev) =>
      prev.includes(variantId)
        ? prev.filter((id) => id !== variantId)
        : [...prev, variantId]
    );
  }, []);

  const isSelected = useCallback(
    (variantId: number) => selectedVariantIds.includes(variantId),
    [selectedVariantIds]
  );

  const clear = useCallback(() => {
    setSelectedVariantIds([]);
  }, []);

  const selectionCount = selectedVariantIds.length;
  const hasSelection = selectionCount > 0;

  return useMemo(
    () => ({
      selectedVariantIds,
      selectionCount,
      hasSelection,
      toggle,
      isSelected,
      clear,
    }),
    [selectedVariantIds, selectionCount, hasSelection, toggle, isSelected, clear]
  );
};
