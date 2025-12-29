"use client";

import { memo, useMemo } from "react";
import { OfferState } from "../hooks/useCartOffers";

type OfferSectionProps = {
  selectionActive: boolean;
  offerInput: string;
  offerState: OfferState;
  submitting: boolean;
  deliveryError: string | null;
  onOfferInputChange: (value: string) => void;
  onSubmitOffer: () => Promise<boolean>;
  onOfferSuccess: () => void;
};

const OfferSection = ({
  selectionActive,
  offerInput,
  offerState,
  submitting,
  deliveryError,
  onOfferInputChange,
  onSubmitOffer,
  onOfferSuccess,
}: OfferSectionProps) => {
  const { min, max, isValid } = offerState;

  const hasInput = offerInput.trim().length > 0;
  const showValidationError = hasInput && !isValid;
  const isDisabled = selectionActive;
  const isSubmitDisabled = !isValid || selectionActive || submitting;

  const inputClassName = useMemo(() => {
    return `w-32 rounded-md border px-3 py-2 text-sm ${
      showValidationError ? "border-red-500" : "border-gray-200"
    }`;
  }, [showValidationError]);

  const helperText = useMemo(() => {
    return `Offre autorisée entre ${min.toFixed(2)} TND et ${max.toFixed(2)} TND`;
  }, [min, max]);

  const handleSubmit = async () => {
    if (deliveryError) {
      alert(
        "Veuillez sélectionner un mode de livraison et renseigner l'adresse/téléphone si nécessaire avant de faire une offre."
      );
      return;
    }

    const wasSuccessful = await onSubmitOffer();
    if (wasSuccessful) {
      onOfferSuccess();
    }
  };

  return (
    <div className="mt-4 flex flex-wrap items-center gap-3">
      <div className="flex flex-col gap-1">
        <div className="flex items-center gap-2">
          <input
            type="number"
            step="0.01"
            min={min.toFixed(2)}
            max={max.toFixed(2)}
            value={offerInput}
            onChange={(event) => onOfferInputChange(event.target.value)}
            placeholder="Prix proposé"
            className={inputClassName}
            disabled={isDisabled}
          />

          <button
            type="button"
            onClick={handleSubmit}
            disabled={isSubmitDisabled}
            className="rounded-md border border-primary px-3 py-2 text-sm font-medium text-primary transition hover:bg-primary hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
          >
            Faire une offre
          </button>
        </div>

        <p className="text-xs text-gray-500">{helperText}</p>
      </div>
    </div>
  );
};

export default memo(OfferSection);
