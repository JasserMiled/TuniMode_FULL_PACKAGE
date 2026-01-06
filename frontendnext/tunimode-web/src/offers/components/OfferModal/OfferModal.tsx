"use client";

import React from "react";
import { Listing } from "@/src/models/Listing";
import OfferDeliverySection from "@/src/offers/components/OfferModal/OfferDeliverySection";
import OfferListingSummary from "@/src/offers/components/OfferModal/OfferListingSummary";
import OfferModalFooter from "@/src/offers/components/OfferModal/OfferModalFooter";
import OfferModalHeader from "@/src/offers/components/OfferModal/OfferModalHeader";
import OfferPricingSummary from "@/src/offers/components/OfferModal/OfferPricingSummary";
import OfferProposedPriceInput from "@/src/offers/components/OfferModal/OfferProposedPriceInput";
import OfferQuantitySection from "@/src/offers/components/OfferModal/OfferQuantitySection";
import ColorSelector from "@/src/offers/components/OfferModal/OfferVariantSection/ColorSelector";
import SizeSelector from "@/src/offers/components/OfferModal/OfferVariantSection/SizeSelector";
import { useOfferDeliveryRules } from "@/src/offers/components/OfferModal/hooks/useOfferDeliveryRules";
import { useOfferPricingRules } from "@/src/offers/components/OfferModal/hooks/useOfferPricingRules";
import { useOfferVariantRules } from "@/src/offers/components/OfferModal/hooks/useOfferVariantRules";

type OfferModalProps = {
  isOpen: boolean;
  listing: Listing;
  quantity: number;
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => void;
  proposedTotal: number;
  setProposedTotal: (value: number) => void;
  onQuantityChange: (value: number) => void;
  errorMessage?: string | null;
  isSubmitting?: boolean;
  selectedSize: string | null;
  selectedColor: string | null;
  setSelectedSize: (value: string | null) => void;
  setSelectedColor: (value: string | null) => void;
  deliveryMode: "retrait" | "livraison" | "";
  setDeliveryMode: (value: "retrait" | "livraison" | "") => void;
  deliveryAddress: string;
  setDeliveryAddress: (value: string) => void;
  deliveryPhone: string;
  setDeliveryPhone: (value: string) => void;
  hasProfileContact: boolean;
  useProfileContact: boolean;
  toggleProfileContact: (checked: boolean) => void;
};

const OfferModal: React.FC<OfferModalProps> = ({
  isOpen,
  listing,
  quantity,
  onClose,
  onSubmit,
  proposedTotal,
  setProposedTotal,
  onQuantityChange,
  errorMessage,
  isSubmitting = false,
  selectedSize,
  selectedColor,
  setSelectedSize,
  setSelectedColor,
  deliveryMode,
  setDeliveryMode,
  deliveryAddress,
  setDeliveryAddress,
  deliveryPhone,
  setDeliveryPhone,
  hasProfileContact,
  useProfileContact,
  toggleProfileContact,
}) => {
  const { unitPrice, defaultTotal, minimumTotal } = useOfferPricingRules(
    listing,
    quantity,
    proposedTotal
  );
  const { sanitizedSizes, sanitizedColors, requiresSize, requiresColor } =
    useOfferVariantRules(listing);
  const { availableModes } = useOfferDeliveryRules(
    listing,
    deliveryMode,
    deliveryAddress,
    deliveryPhone
  );

  const showSizeSelector = requiresSize && sanitizedSizes.length > 0;
  const showColorSelector = requiresColor && sanitizedColors.length > 0;
  const showDeliveryDetails = deliveryMode === "livraison";

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-xl border border-gray-200">
        <OfferModalHeader onClose={onClose} />

        <form onSubmit={onSubmit} className="p-6 space-y-5">
          <OfferListingSummary title={listing.title} />

          <OfferQuantitySection
            quantity={quantity}
            unitPrice={unitPrice}
            onQuantityChange={onQuantityChange}
          />

          {showSizeSelector && (
            <SizeSelector
              options={sanitizedSizes}
              selectedSize={selectedSize}
              onSelect={(value) => setSelectedSize(value)}
            />
          )}

          {showColorSelector && (
            <ColorSelector
              options={sanitizedColors}
              selectedColor={selectedColor}
              onSelect={(value) => setSelectedColor(value)}
            />
          )}

          <OfferDeliverySection
            availableModes={availableModes}
            deliveryMode={deliveryMode}
            onDeliveryModeChange={setDeliveryMode}
            deliveryAddress={deliveryAddress}
            onDeliveryAddressChange={setDeliveryAddress}
            deliveryPhone={deliveryPhone}
            onDeliveryPhoneChange={setDeliveryPhone}
            hasProfileContact={hasProfileContact}
            useProfileContact={useProfileContact}
            onToggleProfileContact={toggleProfileContact}
            showDeliveryDetails={showDeliveryDetails}
          />

          <OfferPricingSummary
            defaultTotal={defaultTotal}
            minimumTotal={minimumTotal}
          />

          <OfferProposedPriceInput
            proposedTotal={proposedTotal}
            onProposedTotalChange={setProposedTotal}
            errorMessage={errorMessage}
          />

          <OfferModalFooter onClose={onClose} isSubmitting={isSubmitting} />
        </form>
      </div>
    </div>
  );
};

export default OfferModal;
