"use client";

import { memo } from "react";
import ListingCard from "@/src/components/ListingCard";
import { CartItem as CartItemModel } from "@/src/models/CartItem";
import ColorBadge from "@/src/components/colors/ColorBadge";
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
  onRemove: (variantId: number) => void;
  onUpdateQuantity: (variantId: number, quantity: number) => void;
};

const CartItem = ({
  item,
  loading,
  selection,
  delivery,
  offers,
  onRemove,
  onUpdateQuantity,
}: CartItemProps) => {
  const {
    totalPrice,
    canOffer,
    deliveryOptions,
    variantColor,
    variantSize,
    hasVariantDetails,
  } = useCartItem(item);

  const isSelected = selection.isSelected(item.variantId);
  const deliveryState = delivery.get(item.sellerId);
  const deliveryError = delivery.getError(item.sellerId);

  const offerState = offers.getOfferState(item.variantId);
  const offerInput = offers.offerInputs[item.variantId] ?? "";
  const isSubmitting = offers.submittingVariantId === item.variantId;

  const quantityDecreaseDisabled = loading || item.quantity <= 1;
  const quantityIncreaseDisabled = loading;

  return (
    <div className="rounded-md border border-gray-200 p-3 space-y-2">
      <div className="flex items-start gap-4">
        <input
          type="checkbox"
          checked={isSelected}
          onChange={() => selection.toggle(item.variantId)}
          className="mt-1 h-4 w-4 accent-primary"
        />

        <div className="w-[90px] shrink-0">
          <ListingCard listing={item.product} miniature />
        </div>

        <div className="flex-1 space-y-1">
<div className="flex items-center gap-3">
  <h3 className="text-base font-semibold text-gray-900">
    {item.product.title}
  </h3>

  <button
    type="button"
    onClick={() => onRemove(item.variantId)}
    disabled={loading}
    className="cursor-pointer flex items-center gap-1 text-sm text-red-600 hover:text-red-700 disabled:opacity-50"
  >
    <TrashIcon className="h-4 w-4" />
    Retirer
  </button>
</div>


          {hasVariantDetails && (
            <div className="flex items-center gap-3 text-sm text-gray-500">
              {variantColor && <ColorBadge color={variantColor} />}
              {variantSize && <span>Taille : {variantSize}</span>}
            </div>
          )}

          <div className="flex items-center gap-2 text-sm">
            <span>Quantité :</span>
            <button
              onClick={() =>
                onUpdateQuantity(item.variantId, item.quantity - 1)
              }
              disabled={quantityDecreaseDisabled}
              className="cursor-pointer  h-6 w-6 rounded-full border text-xs disabled:opacity-50"
            >
              −
            </button>
            <span className="min-w-[24px] text-center">
              {item.quantity}
            </span>
            <button
              onClick={() =>
                onUpdateQuantity(item.variantId, item.quantity + 1)
              }
              disabled={quantityIncreaseDisabled}
              className="cursor-pointer h-6 w-6 rounded-full border text-xs disabled:opacity-50"
            >
              +
            </button>
          </div>

          {deliveryError && isSelected && (
            <p className="text-sm text-red-600">
              {deliveryError}
            </p>
          )}
        </div>

        <div className="text-right">
          <p className="text-sm text-gray-500">Total</p>
          <p className="font-semibold text-gray-900">
            {totalPrice.toFixed(2)} TND
          </p>
        </div>
      </div>

      {canOffer && (
        <OfferSection
          selectionActive={selection.hasSelection}
          offerInput={offerInput}
          offerState={offerState}
          submitting={isSubmitting}
          deliveryError={deliveryError}
          onOfferInputChange={(v) =>
            offers.setOfferInput(item.variantId, v)
          }
          onSubmitOffer={() =>
            offers.submitOffer(item.variantId).then(
              (r) => r.status === "success"
            )
          }
          onOfferSuccess={() => {
            if (selection.isSelected(item.variantId)) {
              selection.toggle(item.variantId);
            }
          }}
        />
      )}
    </div>
  );
};

export default memo(CartItem);
