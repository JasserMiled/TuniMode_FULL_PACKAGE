"use client";

import { memo, useMemo } from "react";
import CartItem from "./CartItem/CartItem";
import DeliveryContactSection from "./DeliveryContactSection";
import SellerTotals from "./SellerTotals";
import { CartItem as CartItemModel } from "@/src/models/CartItem";
import {
  CartItemDelivery,
  CartItemSelection,
  CartItemOffers,
} from "./CartItem";

type SellerBlockProps = {
  sellerId: number;
  sellerName?: string | null;
  items: CartItemModel[];
  delivery: CartItemDelivery;
  selection: CartItemSelection;
  offers: CartItemOffers;
  shippingPrice: number;
  freeShippingThreshold: number | null;
  hasProfileContact: boolean;
  profileAddress?: string | null;
  profilePhone?: string | null;
  loading: boolean;
  onRemove: (variantId: number) => void;
  onUpdateQuantity: (variantId: number, quantity: number) => void;
};

const SellerBlock = ({
  sellerId,
  sellerName,
  items,
  delivery,
  selection,
  offers,
  shippingPrice,
  freeShippingThreshold,
  hasProfileContact,
  profileAddress,
  profilePhone,
  loading,
  onRemove,
  onUpdateQuantity,
}: SellerBlockProps) => {
  const deliveryState = delivery.get(sellerId);

  const hasDelivery = deliveryState.mode === "livraison";

  const subtotal = useMemo(
    () =>
      items.reduce(
        (sum, item) => sum + item.price * item.quantity,
        0
      ),
    [items]
  );

  const isFreeShipping =
    freeShippingThreshold !== null &&
    subtotal >= freeShippingThreshold;

  const shippingAmount =
    hasDelivery && !isFreeShipping ? shippingPrice : 0;

  return (
    <div className="rounded-lg border border-gray-200 bg-white p-4 space-y-4">
      {/* =====================
          TITRE VENDEUR
      ===================== */}
      <h2 className="text-lg font-semibold text-gray-800">
        🏪 {sellerName ?? `Vendeur #${sellerId}`}
      </h2>

      {/* =====================
          ARTICLES
      ===================== */}
      {items.map((item) => (
        <CartItem
          key={item.variantId}
          item={item}
          loading={loading}
          selection={selection}
          delivery={delivery}
          offers={offers}
          onRemove={onRemove}
          onUpdateQuantity={onUpdateQuantity}
        />
      ))}

      {/* =====================
          MODE DE LIVRAISON
          (SOUS LES ARTICLES)
      ===================== */}
      <div className="flex items-center gap-3 text-sm pt-2">
        <label className="font-medium">
          Mode de livraison :
        </label>
        <select
          value={deliveryState.mode}
          onChange={(e) =>
            delivery.update(sellerId, {
              mode: e.target.value as "retrait" | "livraison",
            })
          }
          className="rounded-md border px-2 py-1"
        >
          <option value="">Choisir</option>
          <option value="retrait">Retrait</option>
          <option value="livraison">Livraison</option>
        </select>
      </div>

      {/* =====================
          ADRESSE (SI LIVRAISON)
      ===================== */}
      {hasDelivery && (
        <DeliveryContactSection
          deliveryState={deliveryState}
          hasProfileContact={hasProfileContact}
          profileAddress={profileAddress}
          profilePhone={profilePhone}
          onUpdate={(partial) =>
            delivery.update(sellerId, partial)
          }
        />
      )}

      {/* =====================
          TOTAUX VENDEUR
      ===================== */}
      <SellerTotals
        subtotal={subtotal}
        shipping={shippingAmount}
      />
    </div>
  );
};

export default memo(SellerBlock);
