import { useCallback, useEffect, useState } from "react";

type FeedbackState = {
  type: "success" | "error";
  message: string;
} | null;

type UseAddToCartStateParams = {
  selectedSize?: string | null;
  selectedColor?: string | null;
  onSelectSize?: (size: string | null) => void;
  onSelectColor?: (color: string | null) => void;
  autoDismissMs?: number;
};

export const useAddToCartState = ({
  selectedSize,
  selectedColor,
  onSelectSize,
  onSelectColor,
  autoDismissMs = 2000,
}: UseAddToCartStateParams) => {
  const [internalSize, setInternalSize] = useState<string | null>(
    selectedSize ?? null
  );
  const [internalColor, setInternalColor] = useState<string | null>(
    selectedColor ?? null
  );
  const [feedback, setFeedback] = useState<FeedbackState>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const resolvedSize =
    typeof selectedSize !== "undefined" ? selectedSize : internalSize;
  const resolvedColor =
    typeof selectedColor !== "undefined" ? selectedColor : internalColor;

  const setSelectedSize = useCallback(
    (value: string | null) => {
      if (onSelectSize) {
        onSelectSize(value);
        return;
      }
      setInternalSize(value);
    },
    [onSelectSize]
  );

  const setSelectedColor = useCallback(
    (value: string | null) => {
      if (onSelectColor) {
        onSelectColor(value);
        return;
      }
      setInternalColor(value);
    },
    [onSelectColor]
  );

  useEffect(() => {
    if (feedback?.type !== "success") return;
    const timer = window.setTimeout(() => setFeedback(null), autoDismissMs);
    return () => window.clearTimeout(timer);
  }, [autoDismissMs, feedback]);

  const resetSelections = useCallback(() => {
    setSelectedSize(null);
    setSelectedColor(null);
  }, [setSelectedColor, setSelectedSize]);

  return {
    selectedSize: resolvedSize,
    selectedColor: resolvedColor,
    setSelectedSize,
    setSelectedColor,
    feedback,
    setFeedback,
    clearFeedback: () => setFeedback(null),
    isSubmitting,
    setIsSubmitting,
    resetSelections,
  };
};

export type { FeedbackState };
