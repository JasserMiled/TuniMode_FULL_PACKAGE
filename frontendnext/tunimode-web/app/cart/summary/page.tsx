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
  writeCartSummary,
} from "@/src/utils/cartSummaryStorage";

export default function CartSummaryPage() {
  const { user } = useAuth();
  const { items, loading, checkoutClassic } = useCart();
  const router = useRouter();
  const [summary, setSummary] = useState<CartSummaryData | null>(null);
  const [paymentModes, setPaymentModes] = useState<
    Record<number, "main_propre" | "en_ligne">
  >({});

  useEffect(() => {
    const stored = readCartSummary();
    setSummary(stored);
    if (stored?.paymentModes) {
      setPaymentModes(stored.paymentModes);
    }
  }, []);

  const isClient = user?.role?.toLowerCase() === "client";

  /* ============================
     ARTICLES SÉLECTIONNÉS
  ============================ */
  const selectedItems = useMemo(() => {
    if (!summary) return [];
    return items.filter((item) =>
      summary.selectedVariantIds.includes(item.variantId)
    );
  }, [items, summary]);

  /* ============================
     GROUPEMENT PAR VENDEUR
  ============================ */
  const itemsBySeller = useMemo(() => {
    const map = new Map<number, typeof selectedItems>();
    selectedItems.forEach((item) => {
      if (!map.has(item.sellerId)) {
        map.set(item.sellerId, []);
      }
      map.get(item.sellerId)!.push(item);
    });
    return map;
  }, [selectedItems]);

  /* ============================
     TOTAUX
  ============================ */
  const sellerTotals = useMemo(() => {
    let globalTotal = 0;
    let globalShipping = 0;

    const sellers = Array.from(itemsBySeller.entries()).map(
      ([sellerId, sellerItems]) => {
        const subtotal = sellerItems.reduce(
          (sum, i) => sum + i.price * i.quantity,
          0
        );

        const firstVariantId = sellerItems[0].variantId;
        const mode = summary?.deliveryModes[firstVariantId];
        const address = summary?.deliveryAddresses[firstVariantId];
        const phone = summary?.deliveryPhones[firstVariantId];

        const shipping =
          mode === "livraison"
            ? sellerItems[0].product.shippingPrice ?? 0
            : 0;

        globalTotal += subtotal + shipping;
        globalShipping += shipping;

        return {
          sellerId,
          sellerName:
            sellerItems[0].product.sellerName ??
            `Vendeur #${sellerId}`,
          items: sellerItems,
          paymentInPerson: sellerItems[0].product.sellerPaymentInPerson ?? true,
          paymentOnline: sellerItems[0].product.sellerPaymentOnline ?? false,
          mode,
          address,
          phone,
          subtotal,
          shipping,
          total: subtotal + shipping,
        };
      }
    );

    return { sellers, globalTotal, globalShipping };
  }, [itemsBySeller, summary]);

  const hasDeliveryErrors = sellerTotals.sellers.some(
    (s) =>
      s.mode === "livraison" &&
      (!s.address || !s.phone)
  );

  const resolvedPaymentModes = useMemo(() => {
    const resolved: Record<number, "main_propre" | "en_ligne"> = {};
    sellerTotals.sellers.forEach((seller) => {
      const available: Array<"main_propre" | "en_ligne"> = [];
      if (seller.paymentInPerson) available.push("main_propre");
      if (seller.paymentOnline) available.push("en_ligne");

      const selected = paymentModes[seller.sellerId];
      if (selected && available.includes(selected)) {
        resolved[seller.sellerId] = selected;
        return;
      }

      if (available[0]) {
        resolved[seller.sellerId] = available[0];
      }
    });
    return resolved;
  }, [sellerTotals.sellers, paymentModes]);

  const hasPaymentErrors = sellerTotals.sellers.some(
    (seller) =>
      !seller.paymentInPerson &&
      !seller.paymentOnline
  );

  const handleConfirmCheckout = async () => {
    if (!summary) return;

    await checkoutClassic({
      variantIds: summary.selectedVariantIds,
      deliveryModes: summary.deliveryModes,
      deliveryAddresses: summary.deliveryAddresses,
      deliveryPhones: summary.deliveryPhones,
      paymentModes: resolvedPaymentModes,
    });

    clearCartSummary();
    router.push("/cart");
  };

  /* ============================
     GARDES
  ============================ */
  if (!user || !isClient || !summary) {
    return null;
  }

  /* ============================
     RENDER
  ============================ */
  return (
    <main className="bg-background text-foreground min-h-screen">
      <AppHeader />

      <div className="mx-auto max-w-6xl px-4 py-8 space-y-6">
        <h1 className="text-2xl font-semibold">
          Résumé de votre commande
        </h1>

        {/* ============================
           VENDEURS
        ============================ */}
        {sellerTotals.sellers.map((seller) => (
          <div
            key={seller.sellerId}
            className="rounded-lg border border-gray-200 bg-white p-4 space-y-4"
          >
            <h2 className="text-lg font-semibold">
              🏪 {seller.sellerName}
            </h2>

            {seller.items.map((item) => (
              <div
                key={item.variantId}
                className="flex items-start gap-4 border-b pb-3 last:border-b-0"
              >
                <div className="w-[90px] shrink-0">
                  <ListingCard listing={item.product} miniature />
                </div>

                <div className="flex-1">
                  <p className="font-medium">
                    {item.product.title}
                  </p>
                  <p className="text-sm text-gray-600">
                    Quantité : {item.quantity}
                  </p>

                  {(item.variant?.color ||
                    item.variant?.size) && (
                    <div className="flex items-center gap-3 text-sm">
                      {item.variant?.color && (
                        <ColorBadge
                          color={item.variant.color}
                        />
                      )}
                      {item.variant?.size && (
                        <span>
                          Taille : {item.variant.size}
                        </span>
                      )}
                    </div>
                  )}
                </div>

                <div className="text-right text-sm font-semibold">
                  {(item.price * item.quantity).toFixed(
                    2
                  )}{" "}
                  TND
                </div>
              </div>
            ))}

            {/* LIVRAISON VENDEUR */}
            <div className="text-sm space-y-1">
              <p>
                Mode de livraison :{" "}
                {seller.mode === "livraison"
                  ? "Livraison"
                  : "Retrait"}
              </p>

              {seller.mode === "livraison" && (
                <>
                  <p>Adresse : {seller.address}</p>
                  <p>Téléphone : {seller.phone}</p>
                </>
              )}
            </div>

            {/* PAIEMENT VENDEUR */}
            <div className="text-sm space-y-2">
              <p className="font-medium">
                Mode de paiement
              </p>
              {seller.paymentInPerson || seller.paymentOnline ? (
                <div className="flex flex-col gap-2">
                  {seller.paymentInPerson && (
                    <label className="flex items-center gap-2">
                      <input
                        type="radio"
                        name={`payment-${seller.sellerId}`}
                        value="main_propre"
                        className="h-4 w-4 accent-[#660033]"
                        checked={
                          resolvedPaymentModes[seller.sellerId] ===
                          "main_propre"
                        }
                        onChange={() => {
                          const next: Record<
                            number,
                            "main_propre" | "en_ligne"
                          > = {
                            ...resolvedPaymentModes,
                            [seller.sellerId]: "main_propre",
                          };
                          setPaymentModes(next);
                          if (summary) {
                            const updated = {
                              ...summary,
                              paymentModes: next,
                            };
                            setSummary(updated);
                            writeCartSummary(updated);
                          }
                        }}
                      />
                      Paiement en main propre
                    </label>
                  )}
                  {seller.paymentOnline && (
                    <label className="flex items-center gap-2">
                      <input
                        type="radio"
                        name={`payment-${seller.sellerId}`}
                        value="en_ligne"
                        className="h-4 w-4 accent-[#660033]"
                        checked={
                          resolvedPaymentModes[seller.sellerId] ===
                          "en_ligne"
                        }
                        onChange={() => {
                          const next: Record<
                            number,
                            "main_propre" | "en_ligne"
                          > = {
                            ...resolvedPaymentModes,
                            [seller.sellerId]: "en_ligne",
                          };
                          setPaymentModes(next);
                          if (summary) {
                            const updated = {
                              ...summary,
                              paymentModes: next,
                            };
                            setSummary(updated);
                            writeCartSummary(updated);
                          }
                        }}
                      />
                      Paiement en ligne
                    </label>
                  )}
                </div>
              ) : (
                <p className="text-red-600">
                  Aucun mode de paiement disponible pour ce vendeur.
                </p>
              )}
            </div>

            {/* TOTAUX VENDEUR */}
            <div className="text-right text-sm space-y-1">
              <p>Sous-total : {seller.subtotal.toFixed(2)} TND</p>
              <p>Livraison : {seller.shipping.toFixed(2)} TND</p>
              <p className="font-semibold">
                Total vendeur : {seller.total.toFixed(2)} TND
              </p>
            </div>
          </div>
        ))}

        {/* ============================
           TOTAL GLOBAL
        ============================ */}
        <div className="border-t pt-4 text-right space-y-1">
          <p className="text-sm">
            Livraison totale :{" "}
            {sellerTotals.globalShipping.toFixed(2)} TND
          </p>
          <p className="text-lg font-semibold">
            TOTAL COMMANDE :{" "}
            {sellerTotals.globalTotal.toFixed(2)} TND
          </p>
        </div>

        {/* ACTIONS */}
        <div className="flex justify-between">
          <Link
            href="/cart"
            className="rounded-md border px-6 py-3 text-sm"
          >
            Modifier la commande
          </Link>
          <button
            onClick={handleConfirmCheckout}
            disabled={loading || hasDeliveryErrors || hasPaymentErrors}
            className="cursor-pointer rounded-md bg-primary px-6 py-3 text-sm font-semibold text-white disabled:opacity-50"
          >
            Confirmer la commande
          </button>
        </div>
      </div>
    </main>
  );
}
