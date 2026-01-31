"use client";

import { memo, useMemo } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import CartItem, {
  CartItemDelivery,
  CartItemSelection,
  CartItemOffers,
} from "./CartItem/CartItem";
import DeliveryContactSection from "./DeliveryContactSection";
import SellerTotals from "./SellerTotals";
import { CartItem as CartItemModel } from "@/src/models/CartItem";
import { userProfileQueryOptions } from "@/src/services/queries";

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

const getInitials = (name?: string | null) => {
  if (!name) return "?";

  const parts = name
    .split(" ")
    .map((part) => part.trim())
    .filter(Boolean);

  const initials = parts.map((part) => part[0]?.toUpperCase() ?? "").join("");
  return initials.slice(0, 2) || "?";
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
  const { data: sellerProfile } = useQuery(userProfileQueryOptions(sellerId));
  const deliveryState = delivery.get(sellerId);
  const deliveryError = delivery.getError(sellerId);
  const hasSelectedItem = items.some((item) =>
    selection.isSelected(item.variantId)
  );

  const hasDelivery = deliveryState.mode === "livraison";

  const displayName =
    sellerName ?? sellerProfile?.name ?? `Vendeur #${sellerId}`;
  const avatarUrl = sellerProfile?.avatarUrl ?? null;
  const initials = getInitials(displayName);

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
      <div className="flex items-center gap-3">
        <Link
          href={`/profile/${sellerId}`}
          className="flex items-center gap-3 group"
        >
          <div className="h-10 w-10 rounded-full border border-gray-200 bg-white overflow-hidden flex items-center justify-center text-sm font-semibold text-gray-600">
            {avatarUrl ? (
              <img
                src={avatarUrl}
                alt={`Avatar de ${displayName}`}
                className="h-full w-full object-cover"
              />
            ) : (
              <span>{initials}</span>
            )}
          </div>
          <h2 className="text-lg font-semibold text-gray-800 group-hover:underline">
            {displayName}
          </h2>
        </Link>
      </div>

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
      {hasSelectedItem && deliveryError && (
        <p className="text-sm text-red-600">
          {deliveryError}
        </p>
      )}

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
