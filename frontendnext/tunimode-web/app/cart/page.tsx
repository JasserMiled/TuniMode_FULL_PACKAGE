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

  const selectedItems = useMemo(() => {
    return items.filter((item) => selection.isSelected(item.variantId));
  }, [items, selection]);

  const hasDeliveryErrors = useMemo(() => {
    return selectedItems.some(
      (item) => delivery.getError(item.variantId) !== null
    );
  }, [delivery, selectedItems]);

  const handleProceedToConfirmation = useCallback(() => {
    if (hasDeliveryErrors) {
      alert(
        "Veuillez sélectionner un mode de livraison pour chaque article et renseigner l'adresse/téléphone si nécessaire."
      );
      return;
    }

    writeCartSummary({
      selectedVariantIds: selection.selectedVariantIds,
      deliveryModes: delivery.summary.deliveryModes,
      deliveryAddresses: delivery.summary.deliveryAddresses,
      deliveryPhones: delivery.summary.deliveryPhones,
    });

    router.push("/cart/summary");
  }, [
    delivery.summary.deliveryAddresses,
    delivery.summary.deliveryModes,
    delivery.summary.deliveryPhones,
    hasDeliveryErrors,
    router,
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
                onRemove={removeItem}
                onUpdateQuantity={updateItemQuantity}
              />
            ))
          )}
        </div>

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
