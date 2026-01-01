"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import AppHeader from "@/src/components/AppHeader";
import ListingCard from "@/src/components/ListingCard";
import ColorBadge from "@/src/components/colors/ColorBadge";
import { useAuth } from "@/src/context/AuthContext";
import { useCart } from "@/src/context/CartContext";
import {
  CartSummaryData,
  clearCartSummary,
  readCartSummary,
} from "@/src/utils/cartSummaryStorage";

export default function CartSummaryPage() {
  const { user } = useAuth();
  const { items, loading, checkoutClassic } = useCart();
  const router = useRouter();
  const [summary, setSummary] = useState<CartSummaryData | null>(null);

  useEffect(() => {
    setSummary(readCartSummary());
  }, []);

  const isClient = user?.role?.toLowerCase() === "client";

  const selectedItems = useMemo(() => {
    if (!summary) return [];
    return items.filter((item) =>
      summary.selectedVariantIds.includes(item.variantId)
    );
  }, [items, summary]);

  const selectedTotal = useMemo(
    () =>
      selectedItems.reduce(
        (sum, item) => sum + item.price * item.quantity,
        0
      ),
    [selectedItems]
  );

  const getItemDeliveryErrors = (variantId: number) => {
    const mode = summary?.deliveryModes[variantId];
    if (!mode) {
      return "Veuillez sélectionner un mode de livraison.";
    }
    if (mode === "livraison") {
      const address = (summary?.deliveryAddresses[variantId] ?? "").trim();
      const phone = (summary?.deliveryPhones[variantId] ?? "").trim();
      if (!address || !phone) {
        return "Adresse et téléphone requis pour la livraison.";
      }
    }
    return null;
  };

  const hasDeliveryErrors = selectedItems.some(
    (item) => getItemDeliveryErrors(item.variantId) !== null
  );

  const handleConfirmCheckout = async () => {
    if (!summary?.selectedVariantIds?.length) return;
    await checkoutClassic({
      variantIds: summary.selectedVariantIds,
      deliveryModes: summary.deliveryModes,
      deliveryAddresses: summary.deliveryAddresses,
      deliveryPhones: summary.deliveryPhones,
    });
    clearCartSummary();
    router.push("/cart");
  };

  if (!user) {
    return (
      <main className="mx-auto max-w-4xl px-4 py-10">
        <h1 className="text-2xl font-semibold text-gray-900">
          Résumé de la commande
        </h1>
        <p className="mt-4 text-gray-600">
          Connectez-vous pour accéder au résumé de votre commande.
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
        <h1 className="text-2xl font-semibold text-gray-900">
          Résumé de la commande
        </h1>
        <p className="mt-4 text-gray-600">
          Les vendeurs n'ont pas accès au résumé.
        </p>
      </main>
    );
  }

  if (!summary || summary.selectedVariantIds.length === 0) {
    return (
      <main className="bg-background text-foreground min-h-screen">
        <AppHeader />
        <div className="mx-auto max-w-4xl px-4 py-10">
          <h1 className="text-2xl font-semibold text-gray-900">
            Résumé de la commande
          </h1>
          <p className="mt-4 text-gray-600">
            Aucun article sélectionné pour le résumé.
          </p>
          <Link
            href="/cart"
            className="mt-4 inline-flex items-center rounded-md border border-gray-200 px-4 py-2 text-sm font-semibold text-gray-700"
          >
            Retourner au panier
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="bg-background text-foreground min-h-screen">
      <AppHeader />

      <div className="mx-auto max-w-6xl px-4 py-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold text-gray-900">
              Résumé de votre commande
            </h1>
            <p className="mt-1 text-sm text-gray-500">
              Vérifiez les articles, tailles, couleurs et modes de livraison
              avant confirmation.
            </p>
          </div>
          <div className="text-right">
            <p className="text-sm text-gray-500">Total sélection</p>
            <p className="text-xl font-semibold text-gray-900">
              {selectedTotal.toFixed(2)} TND
            </p>
          </div>
        </div>

        <div className="mt-8 space-y-4">
          {selectedItems.map((item) => {
            const deliveryMode = summary.deliveryModes[item.variantId];
            const address = summary.deliveryAddresses[item.variantId];
            const phone = summary.deliveryPhones[item.variantId];
            const deliveryError = getItemDeliveryErrors(item.variantId);
            const deliveryLabel = item.product.deliveryAvailable
              ? item.product.deliveryPrice === 0
                ? "Free delivery"
                : `${item.product.deliveryPrice.toFixed(2)} TND`
              : "Livraison indisponible";
            return (
              <div
                key={item.variantId}
                className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm"
              >
                <div className="flex flex-wrap items-start gap-4">
                  <div className="w-[100px] shrink-0">
                    <ListingCard listing={item.product} compact />
                  </div>
                  <div className="flex-1">
                    <h2 className="text-lg font-semibold text-gray-900">
                      {item.product.title}
                    </h2>
                    <p className="text-sm text-gray-600">
                      Quantité : {item.quantity}
                    </p>
                    <p className="text-sm text-gray-600">
                      Prix livraison : {deliveryLabel}
                    </p>
                    {(item.variant?.color || item.variant?.size) && (
                      <div className="flex flex-wrap items-center gap-3 text-sm text-gray-600">
                        {item.variant?.color && (
                          <ColorBadge color={item.variant.color} />
                        )}
                        {item.variant?.size && (
                          <span>Taille : {item.variant.size}</span>
                        )}
                      </div>
                    )}
                    <p className="text-sm text-gray-600">
                      Mode de livraison :{" "}
                      {deliveryMode === "livraison" ? "Livraison" : "Retrait"}
                    </p>
                    {deliveryMode === "livraison" && (
                      <div className="mt-2 text-sm text-gray-600">
                        <p>Adresse : {address}</p>
                        <p>Téléphone : {phone}</p>
                      </div>
                    )}
                    {deliveryError && (
                      <p className="mt-2 text-sm text-red-600">
                        {deliveryError}
                      </p>
                    )}
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-gray-500">Total article</p>
                    <p className="text-base font-semibold text-gray-900">
                      {(item.price * item.quantity).toFixed(2)} TND
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/cart"
            className="rounded-md border border-gray-200 px-6 py-3 text-sm font-semibold text-gray-700"
          >
            Modifier la commande
          </Link>
          <button
            type="button"
            onClick={handleConfirmCheckout}
            disabled={loading || hasDeliveryErrors}
            className="cursor-pointer rounded-md bg-primary px-6 py-3 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50"
          >
            Confirmer la commande
          </button>
        </div>
      </div>
    </main>
  );
}
