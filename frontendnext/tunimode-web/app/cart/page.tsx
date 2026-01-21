"use client";

import { useCallback, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import AppHeader from "@/src/components/AppHeader";
import CartHeader from "./CartHeader";
import CartFooter from "./CartFooter";
import SellerBlock from "./SellerBlock";

import { useAuth } from "@/src/context/AuthContext";
import { useCart } from "@/src/context/CartContext";
import { useCartDelivery } from "./hooks/useCartDelivery";
import type { DeliveryMode } from "./domain/delivery";
import { useCartOffers } from "./hooks/useCartOffers";
import { useCartSelection } from "./hooks/useCartSelection";
import { writeCartSummary } from "@/src/utils/cartSummaryStorage";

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

  /* ============================
     GROUPER PAR VENDEUR
  ============================ */
  const itemsBySeller = useMemo(() => {
    const map = new Map<number, typeof items>();
    items.forEach((item) => {
      if (!map.has(item.sellerId)) map.set(item.sellerId, []);
      map.get(item.sellerId)!.push(item);
    });
    return map;
  }, [items]);

  /* ============================
     MÉTADONNÉES VENDEUR
  ============================ */
  const sellerMeta = useMemo(() => {
    const meta = new Map<
      number,
      {
        sellerId: number;
        sellerName: string | null;
        shippingPrice: number;
        freeShippingThreshold: number | null;
        paymentInPerson: boolean;
        paymentOnline: boolean;
      }
    >();

    items.forEach((item) => {
      if (!meta.has(item.sellerId)) {
        meta.set(item.sellerId, {
          sellerId: item.sellerId,
          sellerName: item.product.sellerName ?? null,
          shippingPrice: item.product.shippingPrice ?? 0,
          freeShippingThreshold:
            item.product.freeShippingThreshold ?? null,
          paymentInPerson: item.product.sellerPaymentInPerson ?? true,
          paymentOnline: item.product.sellerPaymentOnline ?? false,
        });
      }
    });

    return meta;
  }, [items]);

  /* ============================
     TOTAUX SÉLECTION
  ============================ */
  const selectedItems = useMemo(
    () => items.filter((i) => selection.isSelected(i.variantId)),
    [items, selection]
  );

  const selectedItemsTotal = useMemo(
    () =>
      selectedItems.reduce(
        (sum, item) => sum + item.price * item.quantity,
        0
      ),
    [selectedItems]
  );

  const selectedShippingTotal = useMemo(() => {
    const seen = new Set<number>();
    return selectedItems.reduce((total, item) => {
      if (seen.has(item.sellerId)) return total;
      seen.add(item.sellerId);

      const state = delivery.get(item.sellerId);
      if (state.mode !== "livraison") return total;

      const meta = sellerMeta.get(item.sellerId);
      if (!meta) return total;

      return total + meta.shippingPrice;
    }, 0);
  }, [selectedItems, delivery, sellerMeta]);

  const hasDeliveryErrors = useMemo(() => {
    const seen = new Set<number>();
    return selectedItems.some((item) => {
      if (seen.has(item.sellerId)) return false;
      seen.add(item.sellerId);
      return delivery.getError(item.sellerId) !== null;
    });
  }, [selectedItems, delivery]);

  /* ============================
     CONFIRMATION
  ============================ */
  const handleConfirm = useCallback(() => {
    if (hasDeliveryErrors) {
      alert(
        "Veuillez compléter les informations de livraison pour chaque vendeur."
      );
      return;
    }

    const deliveryModes: Record<number, DeliveryMode> = {};
    const deliveryAddresses: Record<number, string> = {};
    const deliveryPhones: Record<number, string> = {};
    const paymentModes: Record<number, "main_propre" | "en_ligne"> = {};

    selectedItems.forEach((item) => {
      const state = delivery.get(item.sellerId);
      deliveryModes[item.variantId] = state.mode;
      deliveryAddresses[item.variantId] = state.address;
      deliveryPhones[item.variantId] = state.phone;
    });

    selectedItems.forEach((item) => {
      if (paymentModes[item.sellerId]) return;
      const meta = sellerMeta.get(item.sellerId);
      if (meta?.paymentInPerson) {
        paymentModes[item.sellerId] = "main_propre";
      } else if (meta?.paymentOnline) {
        paymentModes[item.sellerId] = "en_ligne";
      }
    });

    writeCartSummary({
      selectedVariantIds: selection.selectedVariantIds,
      deliveryModes,
      deliveryAddresses,
      deliveryPhones,
      paymentModes,
    });

    router.push("/cart/summary");
  }, [delivery, hasDeliveryErrors, router, selectedItems, selection]);

  /* ============================
     GARDES
  ============================ */
  if (!user) {
    return (
      <main className="mx-auto max-w-4xl px-4 py-10">
        <h1 className="text-2xl font-semibold">Votre panier</h1>
        <p className="mt-4">Connectez-vous pour accéder à votre panier.</p>
        <Link
          href="/auth/login"
          className="mt-4 inline-block rounded-md bg-primary px-4 py-2 text-white"
        >
          Se connecter
        </Link>
      </main>
    );
  }

  if (!isClient) {
    return (
      <main className="mx-auto max-w-4xl px-4 py-10">
        <h1 className="text-2xl font-semibold">Panier</h1>
        <p>Les vendeurs n'ont pas accès au panier.</p>
      </main>
    );
  }

  /* ============================
     RENDER
  ============================ */
  return (
    <main className="min-h-screen bg-background text-foreground">
      <AppHeader />

      <div className="mx-auto max-w-6xl px-4 py-8 space-y-6">
        <CartHeader items={items} syncing={syncing} />

        {isCartEmpty ? (
          <div className="rounded-lg border border-dashed p-8 text-center text-gray-600">
            Votre panier est vide.
          </div>
        ) : (
          Array.from(itemsBySeller.entries()).map(
            ([sellerId, sellerItems]) => {
              const meta = sellerMeta.get(sellerId);

              return (
                <SellerBlock
                  key={sellerId}
                  sellerId={sellerId}
                  sellerName={meta?.sellerName}
                  items={sellerItems}
                  delivery={delivery}
                  selection={selection}
                  offers={offers}
                  shippingPrice={meta?.shippingPrice ?? 0}
                  freeShippingThreshold={
                    meta?.freeShippingThreshold ?? null
                  }
                  hasProfileContact={hasProfileContact}
                  profileAddress={user.address}
                  profilePhone={user.phone}
                  loading={loading}
                  onRemove={removeItem}
                  onUpdateQuantity={updateItemQuantity}
                />
              );
            }
          )
        )}

        {selection.hasSelection && (
          <div className="text-right space-y-1">
            <p className="text-sm text-gray-500">
              Livraison : {selectedShippingTotal.toFixed(2)} TND
            </p>
            <p className="text-lg font-semibold">
              TOTAL COMMANDE :{" "}
              {(selectedItemsTotal + selectedShippingTotal).toFixed(2)}{" "}
              TND
            </p>
          </div>
        )}

        <CartFooter
          hasSelection={selection.hasSelection}
          loading={loading}
          hasDeliveryErrors={hasDeliveryErrors}
          onConfirm={handleConfirm}
        />
      </div>
    </main>
  );
}
