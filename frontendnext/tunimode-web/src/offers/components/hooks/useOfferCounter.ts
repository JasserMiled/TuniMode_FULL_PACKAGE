"use client";

import { useCallback, useEffect, useState } from "react";

type UseOfferCounterParams = {
  offerId: number;
  value: string;
  onCounterChange: (offerId: number, value: string) => void;
  onSubmit: (offerId: number, value: number) => void;
};

export function useOfferCounter({
  offerId,
  value,
  onCounterChange,
  onSubmit,
}: UseOfferCounterParams) {
  const [internalValue, setInternalValue] = useState(value);

  useEffect(() => {
    setInternalValue(value);
  }, [value]);

  const handleChange = useCallback(
    (nextValue: string) => {
      setInternalValue(nextValue);
      onCounterChange(offerId, nextValue);
    },
    [offerId, onCounterChange]
  );

  const submitCounter = useCallback(() => {
    const nextValue = Number(internalValue);
    if (!Number.isFinite(nextValue) || nextValue <= 0) return;

    onSubmit(offerId, nextValue);
  }, [internalValue, offerId, onSubmit]);

  return {
    value: internalValue,
    onChange: handleChange,
    submitCounter,
  };
}
