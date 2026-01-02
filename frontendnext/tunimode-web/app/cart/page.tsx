"use client";

import { useCallback, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/src/context/AuthContext";
import { useCart } from "@/src/context/CartContext";
import AppHeader from "@/src/components/AppHeader";
import { writeCartSummary } from "@/src/utils/cartSummaryStorage";
import CartHeader from "./CartHeader";
import CartFooter from "./CartFooter";
import CartItem from "./CartItem/CartItem";
import { useCartDelivery } from "./hooks/useCartDelivery";
import { useCartOffers } from "./hooks/useCartOffers";
import { useCartSelection } from "./hooks/useCartSelection";

export default function CartPage() {
  const { user } = useAuth();
  const {
    items,
    loading,
    syncing,
    removeItem,
    updateItemQuantity,
    checkoutOffer,
  } = useCart();
  const selection = useCartSelection();
  const delivery = useCartDelivery();
  const offers = useCartOffers({ items, checkoutOffer });
  const router = useRouter();

  const isClient = user?.role?.toLowerCase() === "client";
  const hasProfileContact = Boolean(user?.address || user?.phone);
  const isCartEmpty = items.length === 0;

  const sellerMeta = useMemo(() => {
    const map = new Map<
      number,
      {
        sellerId: number;
        sellerName: string | null;
        subtotal: number;
        shippingPrices: number[];
        freeShippingThresholds: number[];
        supportsDelivery: boolean;
        supportsPickup: boolean;
      }
    >();

    items.forEach((item) => {
      const current = map.get(item.sellerId) ?? {
        sellerId: item.sellerId,
        sellerName: item.product.sellerName ?? null,
        subtotal: 0,
        shippingPrices: [],
        freeShippingThresholds: [],
        supportsDelivery: true,
        supportsPickup: true,
      };

      current.subtotal += item.price * item.quantity;

      if (typeof item.product.shippingPrice === "number") {
        current.shippingPrices.push(item.product.shippingPrice);
      }
      if (typeof item.product.freeShippingThreshold === "number") {
        current.freeShippingThresholds.push(item.product.freeShippingThreshold);
      }
      if (!item.product.deliveryAvailable) {
        current.supportsDelivery = false;
      }
      if (!item.product.pickupOnSite) {
        current.supportsPickup = false;
      }

      map.set(item.sellerId, current);
    });

    const result: Record<
      number,
      {
        sellerId: number;
        sellerName: string | null;
        subtotal: number;
        shippingPrice: number;
        freeShippingThreshold: number | null;
        supportsDelivery: boolean;
        supportsPickup: boolean;
      }
    > = {};

    map.forEach((value, sellerId) => {
      const shippingPrice = value.shippingPrices.length
        ? Math.max(...value.shippingPrices)
        : 0;
      const freeShippingThreshold = value.freeShippingThresholds.length
        ? Math.min(...value.freeShippingThresholds)
        : null;

      result[sellerId] = {
        sellerId,
        sellerName: value.sellerName,
        subtotal: value.subtotal,
        shippingPrice,
        freeShippingThreshold,
        supportsDelivery: value.supportsDelivery,
        supportsPickup: value.supportsPickup,
      };
    });

    return result;
  }, [items]);

  const sellerFirstVariantId = useMemo(() => {
    const map = new Map<number, number>();
    items.forEach((item) => {
      if (!map.has(item.sellerId)) {
        map.set(item.sellerId, item.variantId);
      }
    });
    return map;
  }, [items]);

  const sellerDeliveryOptions = useMemo(() => {
    const optionsBySeller = new Map<
      number,
      Array<{ value: "retrait" | "livraison"; label: string }>
    >();

    Object.values(sellerMeta).forEach((meta) => {
      const options: Array<{ value: "retrait" | "livraison"; label: string }> =
        [];
      if (meta.supportsPickup) {
        options.push({ value: "retrait", label: "Retrait" });
      }
      if (meta.supportsDelivery) {
        options.push({ value: "livraison", label: "Livraison" });
      }
      optionsBySeller.set(meta.sellerId, options);
    });

    return optionsBySeller;
  }, [sellerMeta]);

  const selectedItems = useMemo(() => {
    return items.filter((item) => selection.isSelected(item.variantId));
  }, [items, selection]);

  const hasDeliveryErrors = useMemo(() => {
    const seen = new Set<number>();
    return selectedItems.some((item) => {
      if (seen.has(item.sellerId)) return false;
      seen.add(item.sellerId);
      return delivery.getError(item.sellerId) !== null;
    });
  }, [delivery, selectedItems]);

  const selectedItemsTotal = useMemo(() => {
    return selectedItems.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );
  }, [selectedItems]);

  const selectedShippingTotal = useMemo(() => {
    const seen = new Set<number>();
    return selectedItems.reduce((total, item) => {
      if (seen.has(item.sellerId)) return total;
      seen.add(item.sellerId);
      const meta = sellerMeta[item.sellerId];
      if (!meta) return total;
      const deliveryState = delivery.get(item.sellerId);
      if (deliveryState.mode !== "livraison") return total;
      if (!meta.supportsDelivery) return total;
      const isFreeShipping =
        meta.freeShippingThreshold !== null &&
        meta.subtotal >= meta.freeShippingThreshold;
      return total + (isFreeShipping ? 0 : meta.shippingPrice);
    }, 0);
  }, [delivery, selectedItems, sellerMeta]);

  const handleProceedToConfirmation = useCallback(() => {
    if (hasDeliveryErrors) {
      alert(
        "Veuillez sélectionner un mode de livraison pour chaque vendeur et renseigner l'adresse/téléphone si nécessaire."
      );
      return;
    }

    const deliveryModes: Record<number, "retrait" | "livraison" | ""> = {};
    const deliveryAddresses: Record<number, string> = {};
    const deliveryPhones: Record<number, string> = {};

    selectedItems.forEach((item) => {
      const sellerDelivery = delivery.get(item.sellerId);
      deliveryModes[item.variantId] = sellerDelivery.mode;
      deliveryAddresses[item.variantId] = sellerDelivery.address;
      deliveryPhones[item.variantId] = sellerDelivery.phone;
    });

    writeCartSummary({
      selectedVariantIds: selection.selectedVariantIds,
      deliveryModes,
      deliveryAddresses,
      deliveryPhones,
    });

    router.push("/cart/summary");
  }, [
    delivery,
    hasDeliveryErrors,
    router,
    selectedItems,
    selection.selectedVariantIds,
  ]);

  if (!user) {
    return (
      <main className="mx-auto max-w-4xl px-4 py-10">
        <h1 className="text-2xl font-semibold text-gray-900">Votre panier</h1>
        <p className="mt-4 text-gray-600">
          Connectez-vous pour accéder à votre panier.
        </p>
        <Link
          href="/auth/login"
          className="mt-4 inline-flex items-center rounded-md bg-primary px-4 py-2 text-white"
        >
          Se connecter
        </Link>
      </main>
    );
  }

  if (!isClient) {
    return (
      <main className="mx-auto max-w-4xl px-4 py-10">
        <h1 className="text-2xl font-semibold text-gray-900">Panier</h1>
        <p className="mt-4 text-gray-600">
          Les vendeurs n'ont pas accès au panier.
        </p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-background text-foreground">
      <AppHeader />

      <div className="mx-auto max-w-6xl px-4 py-8">
        <CartHeader items={items} syncing={syncing} />

        <div className="mt-8 space-y-4">
          {isCartEmpty ? (
            <div className="rounded-lg border border-dashed border-gray-300 p-8 text-center text-gray-600">
              Votre panier est vide.
            </div>
          ) : (
            items.map((item) => (
              <CartItem
                key={item.variantId}
                item={item}
                loading={loading}
                selection={selection}
                delivery={delivery}
                offers={offers}
                profileAddress={user?.address}
                profilePhone={user?.phone}
                hasProfileContact={hasProfileContact}
                showDeliverySection={
                  sellerFirstVariantId.get(item.sellerId) === item.variantId
                }
                sellerLabel={`Livraison pour ${
                  sellerMeta[item.sellerId]?.sellerName ??
                  `vendeur #${item.sellerId}`
                }`}
                deliveryOptions={
                  sellerDeliveryOptions.get(item.sellerId) ?? []
                }
                shippingPrice={sellerMeta[item.sellerId]?.shippingPrice ?? 0}
                freeShippingThreshold={
                  sellerMeta[item.sellerId]?.freeShippingThreshold ?? null
                }
                sellerSubtotal={sellerMeta[item.sellerId]?.subtotal ?? 0}
                onRemove={removeItem}
                onUpdateQuantity={updateItemQuantity}
              />
            ))
          )}
        </div>

        {selection.hasSelection && (
          <div className="mt-6 flex flex-wrap items-center justify-end gap-6 text-right">
            <div>
              <p className="text-sm text-gray-500">Total livraison (sélection)</p>
              <p className="text-base font-semibold text-gray-900">
                {selectedShippingTotal.toFixed(2)} TND
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Total sélection</p>
              <p className="text-lg font-semibold text-gray-900">
                {(selectedItemsTotal + selectedShippingTotal).toFixed(2)} TND
              </p>
            </div>
          </div>
        )}

        <CartFooter
          hasSelection={selection.hasSelection}
          loading={loading}
          hasDeliveryErrors={hasDeliveryErrors}
          onConfirm={handleProceedToConfirmation}
        />
      </div>
    </main>
  );
}
