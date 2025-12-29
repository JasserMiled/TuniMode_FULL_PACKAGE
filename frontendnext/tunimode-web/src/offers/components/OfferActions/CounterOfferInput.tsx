"use client";

import { memo } from "react";
import type { MouseEvent } from "react";
import type { Offer } from "@/src/models/Offer";
import useOfferActions from "@/src/hooks/useOfferActions";
import { useOfferCounter } from "@/src/offers/components/hooks/useOfferCounter";
import OfferActionButton from "@/src/offers/components/OfferActions/OfferActionButton";

type CounterOfferInputProps = {
  offer: Offer;
  value: string;
  canRespond: boolean;
  canCounter: boolean;
  onCounterChange: (offerId: number, value: string) => void;
  onRefetchOrders: () => Promise<any>;
  onRefetchOffers: () => Promise<any>;
  onStopPropagation: (event: MouseEvent<HTMLElement>) => void;
};

function CounterOfferInput({
  offer,
  value,
  canRespond,
  canCounter,
  onCounterChange,
  onRefetchOrders,
  onRefetchOffers,
  onStopPropagation,
}: CounterOfferInputProps) {
  const { counterOffer } = useOfferActions({
    onRefetchOrders,
    onRefetchOffers,
  });

  const { value: counterValue, onChange, submitCounter } = useOfferCounter({
    offerId: offer.id,
    value,
    onCounterChange,
    onSubmit: counterOffer,
  });

  if (!canCounter) {
    return null;
  }

  return (
    <div className="mt-3 flex flex-wrap gap-2 items-center">
      <input
        type="number"
        min="0"
        step="0.01"
        value={counterValue}
        disabled={!canRespond}
        onClick={onStopPropagation}
        onChange={(event) => onChange(event.target.value)}
        placeholder="Votre contre-offre"
        className={`border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 ${
          !canRespond
            ? "bg-gray-100 cursor-not-allowed"
            : "border-gray-200 focus:ring-blue-500"
        }`}
      />
      <OfferActionButton
        label="Contre-offre"
        variant="secondary"
        onClick={(event) => {
          onStopPropagation(event);
          submitCounter();
        }}
      />
    </div>
  );
}

export default memo(CounterOfferInput);
