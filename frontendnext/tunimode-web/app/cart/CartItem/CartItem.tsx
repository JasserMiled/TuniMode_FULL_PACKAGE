"use client";

import { memo } from "react";
import ListingCard from "@/src/components/ListingCard";
import { CartItem as CartItemModel } from "@/src/models/CartItem";
import ColorBadge from "@/src/components/colors/ColorBadge";
import DeliverySection from "./DeliverySection";
import OfferSection from "./OfferSection";
import { useCartItem } from "./hooks";
import { DeliveryState } from "../hooks/useCartDelivery";
import { OfferState } from "../hooks/useCartOffers";
import { TrashIcon } from "@heroicons/react/24/outline";

export type CartItemSelection = {
  isSelected: (variantId: number) => boolean;
  toggle: (variantId: number) => void;
  hasSelection: boolean;
};

export type CartItemDelivery = {
  get: (sellerId: number) => DeliveryState;
  update: (sellerId: number, partial: Partial<DeliveryState>) => void;
  getError: (sellerId: number) => string | null;
};

export type CartItemOffers = {
  offerInputs: Record<number, string>;
  submittingVariantId: number | null;
  getOfferState: (variantId: number) => OfferState;
  setOfferInput: (variantId: number, value: string) => void;
  submitOffer: (
    variantId: number
  ) => Promise<{ status: "success" | "invalid" | "missing" }>;
};

type CartItemProps = {
  item: CartItemModel;
  loading: boolean;
  selection: CartItemSelection;
  delivery: CartItemDelivery;
  offers: CartItemOffers;
  profileAddress?: string | null;
  profilePhone?: string | null;
  hasProfileContact: boolean;
  showDeliverySection: boolean;
  sellerLabel?: string;
  deliveryOptions: Array<{ value: "retrait" | "livraison"; label: string }>;
  shippingPrice: number;
  freeShippingThreshold: number | null;
  sellerSubtotal: number;
  onRemove: (variantId: number) => void;
  onUpdateQuantity: (variantId: number, quantity: number) => void;
};

const CartItem = ({
  item,
  loading,
  selection,
  delivery,
  offers,
  profileAddress,
  profilePhone,
  hasProfileContact,
  showDeliverySection,
  sellerLabel,
  deliveryOptions,
  shippingPrice,
  freeShippingThreshold,
  sellerSubtotal,
  onRemove,
  onUpdateQuantity,
}: CartItemProps) => {
  const {
    totalPrice,
    canOffer,
    deliveryOptions: fallbackDeliveryOptions,
    variantColor,
    variantSize,
    hasVariantDetails,
  } = useCartItem(item);
  const resolvedDeliveryOptions =
    deliveryOptions.length > 0 ? deliveryOptions : fallbackDeliveryOptions;

  const isSelected = selection.isSelected(item.variantId);
  const deliveryState = delivery.get(item.sellerId);
  const deliveryError = delivery.getError(item.sellerId);

  const offerState = offers.getOfferState(item.variantId);
  const offerInput = offers.offerInputs[item.variantId] ?? "";
  const isSubmitting = offers.submittingVariantId === item.variantId;

  const quantityDecreaseDisabled = loading || item.quantity <= 1;
  const quantityIncreaseDisabled = loading;

  const handleDecrease = () =>
    onUpdateQuantity(item.variantId, item.quantity - 1);
  const handleIncrease = () =>
    onUpdateQuantity(item.variantId, item.quantity + 1);
  const handleRemove = () => onRemove(item.variantId);
  const handleToggleSelection = () => selection.toggle(item.variantId);

  const handleOfferInput = (value: string) =>
    offers.setOfferInput(item.variantId, value);

  const handleSubmitOffer = async () => {
    const result = await offers.submitOffer(item.variantId);
    return result.status === "success";
  };

  const handleOfferSuccess = () => {
    if (selection.isSelected(item.variantId)) {
      selection.toggle(item.variantId);
    }
  };

  return (
    <div className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
      <div className="flex flex-wrap items-start gap-4">
        <input
          type="checkbox"
          checked={isSelected}
          onChange={handleToggleSelection}
          className="mt-1 h-4 w-4 accent-primary"
        />
        <div className="w-[100px] shrink-0">
          <ListingCard listing={item.product} compact />
        </div>
        <div className="flex-1">
<div className="flex items-center gap-2">
  <h2 className="text-lg font-semibold text-gray-900">
    {item.product.title}
  </h2>

  <button
  type="button"
  onClick={handleRemove}
  disabled={loading}
  className="
    ml-2
    flex items-center gap-1
    cursor-pointer
    text-sm text-red-600
    transition
    hover:text-red-700
    disabled:cursor-not-allowed disabled:opacity-50
  "
  aria-label={`Retirer ${item.product.title} du panier`}
>
  <TrashIcon className="h-4 w-4" />
  <span>Retirer</span>
</button>

</div>


		  
          <div className="mt-1 flex flex-wrap items-center gap-2 text-sm text-gray-500">
            <span>Quantité :</span>
            <div className="flex items-center gap-2">
<button
  type="button"
  onClick={handleDecrease}
  disabled={quantityDecreaseDisabled}
  className="
    flex h-6 w-6
    items-center justify-center
    rounded-full border border-gray-200
    text-xs text-gray-700
    cursor-pointer
    transition
    hover:border-primary hover:text-primary
    disabled:cursor-not-allowed disabled:opacity-50
  "
>
  −
</button>
              <span className="min-w-[24px] text-center font-medium text-gray-900">
                {item.quantity}
              </span>
<button
  type="button"
  onClick={handleIncrease}
  disabled={quantityIncreaseDisabled}
  className="
    flex h-6 w-6
    items-center justify-center
    rounded-full border border-gray-200
    text-xs text-gray-700
    cursor-pointer
    transition
    hover:border-primary hover:text-primary
    disabled:cursor-not-allowed disabled:opacity-50
  "
>
  +
</button>

            </div>
          </div>
          <p className="text-sm text-gray-500">
            Prix unitaire : {item.price.toFixed(2)} TND
          </p>
          {hasVariantDetails && (
            <div className="flex flex-wrap items-center gap-3 text-sm text-gray-500">
              {variantColor && <ColorBadge color={variantColor} />}
              {variantSize && <span>Taille : {variantSize}</span>}
            </div>
          )}
          {showDeliverySection ? (
            <DeliverySection
              options={resolvedDeliveryOptions}
              selected={isSelected}
              deliveryState={deliveryState}
              deliveryError={deliveryError}
              sellerLabel={sellerLabel}
              shippingPrice={shippingPrice}
              freeShippingThreshold={freeShippingThreshold}
              sellerSubtotal={sellerSubtotal}
              hasProfileContact={hasProfileContact}
              profileAddress={profileAddress}
              profilePhone={profilePhone}
              onUpdateDelivery={(partial) =>
                delivery.update(item.sellerId, partial)
              }
            />
          ) : (
            <p className="mt-2 text-sm text-gray-500">
              Mode de livraison du vendeur :{" "}
              {deliveryState.mode
                ? deliveryState.mode === "livraison"
                  ? "Livraison"
                  : "Retrait"
                : "Non sélectionné"}
            </p>
          )}
        </div>
        <div className="flex flex-col items-end gap-2">




          <div className="text-right">
            <p className="text-sm text-gray-500">Total</p>
            <p className="text-base font-semibold text-gray-900">
              {totalPrice.toFixed(2)} TND
            </p>
          </div>
        </div>
      </div>

      {canOffer && (
        <OfferSection
          selectionActive={selection.hasSelection}
          offerInput={offerInput}
          offerState={offerState}
          submitting={isSubmitting}
          deliveryError={deliveryError}
          onOfferInputChange={handleOfferInput}
          onSubmitOffer={handleSubmitOffer}
          onOfferSuccess={handleOfferSuccess}
        />
      )}
    </div>
  );
};

export default memo(CartItem);
