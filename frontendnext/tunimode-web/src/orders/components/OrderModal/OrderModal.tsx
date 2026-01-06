"use client";

import React from "react";
import { Listing } from "@/src/models/Listing";
import OrderDeliverySection from "@/src/orders/components/OrderModal/OrderDeliverySection";
import OrderModalFooter from "@/src/orders/components/OrderModal/OrderModalFooter";
import OrderModalHeader from "@/src/orders/components/OrderModal/OrderModalHeader";
import OrderQuantitySection from "@/src/orders/components/OrderModal/OrderQuantitySection";
import ColorSelector from "@/src/orders/components/OrderModal/OrderVariantSection/ColorSelector";
import SizeSelector from "@/src/orders/components/OrderModal/OrderVariantSection/SizeSelector";
import { useOrderDeliveryRules } from "@/src/orders/components/OrderModal/hooks/useOrderDeliveryRules";
import { useOrderVariantRules } from "@/src/orders/components/OrderModal/hooks/useOrderVariantRules";

type OrderModalProps = {
  isOpen: boolean;
  listing: Listing;
  orderQuantity: number;
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => void;
  selectedSize: string | null;
  selectedColor: string | null;
  setOrderQuantity: (value: number) => void;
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
  isSubmitting: boolean;
};

const OrderModal: React.FC<OrderModalProps> = ({
  isOpen,
  listing,
  orderQuantity,
  onClose,
  onSubmit,
  selectedSize,
  selectedColor,
  setOrderQuantity,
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
  isSubmitting,
}) => {
  const { sanitizedSizes, sanitizedColors, requiresSize, requiresColor } =
    useOrderVariantRules(listing);
  const { availableModes } = useOrderDeliveryRules(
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
        <OrderModalHeader onClose={onClose} />

        <form onSubmit={onSubmit} className="p-6 space-y-5">
          <OrderQuantitySection
            quantity={orderQuantity}
            onQuantityChange={setOrderQuantity}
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

          <OrderDeliverySection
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

          <OrderModalFooter onClose={onClose} isSubmitting={isSubmitting} />
        </form>
      </div>
    </div>
  );
};

export default OrderModal;
