"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import AppHeader from "@/src/components/AppHeader";
import { ordersClient } from "@/src/services/ordersClient";
import { formatAmount } from "@/src/utils/formatters";
import {
  clearOrderDraft,
  loadOrderDraft,
  OrderDraft,
  saveOrderDraft,
} from "@/src/orders/orderDraft";

export default function OrderSummaryPage() {
  const router = useRouter();
  const [draft, setDraft] = useState<OrderDraft | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const storedDraft = loadOrderDraft();
    if (!storedDraft) {
      router.replace("/");
      return;
    }
    setDraft(storedDraft);
  }, [router]);

  const { subtotal, shippingAmount, totalAmount, hasFreeShipping } = useMemo(() => {
    if (!draft) {
      return {
        subtotal: 0,
        shippingAmount: 0,
        totalAmount: 0,
        hasFreeShipping: false,
      };
    }

    const subtotalValue = Number(draft.unitPrice * draft.quantity);
    const baseShipping =
      draft.deliveryMode === "livraison" ? Number(draft.shippingPrice ?? 0) : 0;
    const threshold = draft.freeShippingThreshold ?? null;
    const freeShipping =
      draft.deliveryMode === "livraison" &&
      threshold != null &&
      subtotalValue >= threshold;
    const shippingValue = freeShipping ? 0 : baseShipping;

    return {
      subtotal: subtotalValue,
      shippingAmount: shippingValue,
      totalAmount: subtotalValue + shippingValue,
      hasFreeShipping: freeShipping,
    };
  }, [draft]);

  const availableDeliveryModes = useMemo(() => {
    if (!draft) return [];
    const modes: Array<"retrait" | "livraison"> = [];
    if (draft.pickupOnSite) modes.push("retrait");
    if (draft.deliveryAvailable) modes.push("livraison");
    return modes;
  }, [draft]);

  const deliveryError = useMemo(() => {
    if (!draft) return null;
    if (availableDeliveryModes.length === 0) {
      return "Aucun mode de livraison ou retrait disponible.";
    }
    if (!draft.deliveryMode) {
      return "Veuillez sélectionner un mode de livraison.";
    }
    if (draft.deliveryMode === "livraison") {
      const address = draft.deliveryAddress?.trim() ?? "";
      const phone = draft.deliveryPhone?.trim() ?? "";
      if (!address || !phone) {
        return "Adresse et téléphone requis pour la livraison.";
      }
    }
    return null;
  }, [availableDeliveryModes.length, draft]);

  const resolvedPaymentMode = useMemo(() => {
    if (!draft) return "main_propre";
    const available: Array<"main_propre" | "en_ligne"> = [];
    if (draft.paymentInPerson) available.push("main_propre");
    if (draft.paymentOnline) available.push("en_ligne");
    if (available.includes(draft.paymentMode)) {
      return draft.paymentMode;
    }
    return available[0] ?? "main_propre";
  }, [draft]);

  const hasPaymentError =
    draft && !draft.paymentInPerson && !draft.paymentOnline;

  const updateDraft = (partial: Partial<OrderDraft>) => {
    setDraft((prev) => {
      if (!prev) return prev;
      const updated = { ...prev, ...partial };
      saveOrderDraft(updated);
      return updated;
    });
  };

  const handleConfirm = async () => {
    if (!draft) return;
    if (hasPaymentError) {
      setErrorMessage(
        "Aucun mode de paiement disponible pour ce vendeur."
      );
      return;
    }
    if (deliveryError) {
      setErrorMessage(deliveryError);
      return;
    }
    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      await ordersClient.createOrder({
        variantId: draft.variantId,
        quantity: draft.quantity,
        receptionMode: draft.deliveryMode,
        paymentMode: resolvedPaymentMode,
        shippingAddress:
          draft.deliveryMode === "livraison" ? draft.deliveryAddress : undefined,
        phone: draft.deliveryMode === "livraison" ? draft.deliveryPhone : undefined,
      });
      clearOrderDraft();
      router.push("/orders");
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Impossible de passer la commande."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!draft) {
    return null;
  }

  return (
    <main className="bg-background text-foreground min-h-screen">
      <AppHeader />

      <div className="max-w-4xl mx-auto px-4 pt-10 pb-20 space-y-8">
        <div className="space-y-2">
          <h1 className="text-2xl font-semibold">Résumé de votre commande</h1>
          <p className="text-sm text-neutral-600">
            Vérifiez les détails avant de confirmer votre achat.
          </p>
        </div>

        {errorMessage && (
          <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {errorMessage}
          </div>
        )}

        <div className="grid gap-6 md:grid-cols-[2fr_1fr]">
          <section className="rounded-xl border border-neutral-200 bg-white p-6 space-y-6">
            <div className="flex flex-col gap-4 sm:flex-row">
              <div className="h-28 w-28 overflow-hidden rounded-lg border bg-neutral-50">
                {draft.listingImageUrl ? (
                  <img
                    src={draft.listingImageUrl}
                    alt={draft.listingTitle}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-xs text-neutral-400">
                    Aucune image
                  </div>
                )}
              </div>
              <div className="flex-1 space-y-2">
                <h2 className="text-lg font-semibold">{draft.listingTitle}</h2>
                <p className="text-sm text-neutral-500">
                  Quantité : <span className="font-medium">{draft.quantity}</span>
                </p>
                {draft.selectedSize && (
                  <p className="text-sm text-neutral-500">
                    Taille : <span className="font-medium">{draft.selectedSize}</span>
                  </p>
                )}
                {draft.selectedColorName && (
                  <p className="text-sm text-neutral-500">
                    Couleur :{" "}
                    <span className="font-medium">{draft.selectedColorName}</span>
                  </p>
                )}
                {!draft.selectedColorName && draft.selectedColorId && (
                  <p className="text-sm text-neutral-500">
                    Couleur :{" "}
                    <span className="font-medium">#{draft.selectedColorId}</span>
                  </p>
                )}
              </div>
            </div>

            <div className="rounded-lg border border-neutral-200 bg-neutral-50 p-4 space-y-2 text-sm">
              <p className="font-medium text-neutral-800">Mode de réception</p>
              {availableDeliveryModes.length > 0 ? (
                <div className="space-y-3 text-neutral-600">
                  <div className="flex flex-wrap gap-4">
                    {availableDeliveryModes.includes("retrait") && (
                      <label className="flex items-center gap-2">
                        <input
                          type="radio"
                          name="delivery-mode"
                          value="retrait"
                          className="h-4 w-4 accent-[#660033]"
                          checked={draft.deliveryMode === "retrait"}
                          onChange={() => updateDraft({ deliveryMode: "retrait" })}
                        />
                        Retrait
                      </label>
                    )}
                    {availableDeliveryModes.includes("livraison") && (
                      <label className="flex items-center gap-2">
                        <input
                          type="radio"
                          name="delivery-mode"
                          value="livraison"
                          className="h-4 w-4 accent-[#660033]"
                          checked={draft.deliveryMode === "livraison"}
                          onChange={() => updateDraft({ deliveryMode: "livraison" })}
                        />
                        Livraison
                      </label>
                    )}
                  </div>

                  {draft.deliveryMode === "livraison" && (
                    <div className="space-y-3 rounded-lg border border-neutral-200 bg-white p-3">
                      <div className="space-y-1">
                        <label className="text-xs font-medium text-neutral-700">
                          Adresse
                        </label>
                        <input
                          type="text"
                          value={draft.deliveryAddress ?? ""}
                          onChange={(event) =>
                            updateDraft({ deliveryAddress: event.target.value })
                          }
                          placeholder="Saisissez votre adresse"
                          className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-xs font-medium text-neutral-700">
                          Téléphone
                        </label>
                        <input
                          type="tel"
                          value={draft.deliveryPhone ?? ""}
                          onChange={(event) =>
                            updateDraft({ deliveryPhone: event.target.value })
                          }
                          placeholder="Saisissez votre numéro"
                          className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm"
                        />
                      </div>
                    </div>
                  )}

                  {deliveryError && (
                    <p className="text-xs text-red-600">{deliveryError}</p>
                  )}
                </div>
              ) : (
                <p className="text-sm text-red-600">
                  Aucun mode de livraison ou retrait disponible.
                </p>
              )}
            </div>

            <div className="rounded-lg border border-neutral-200 bg-neutral-50 p-4 space-y-2 text-sm">
              <p className="font-medium text-neutral-800">Mode de paiement</p>
              {draft.paymentInPerson || draft.paymentOnline ? (
                <div className="space-y-2 text-neutral-600">
                  {draft.paymentInPerson && (
                    <label className="flex items-center gap-2">
                      <input
                        type="radio"
                        name="payment-mode"
                        className="h-4 w-4 accent-[#660033]"
                        value="main_propre"
                        checked={resolvedPaymentMode === "main_propre"}
                        onChange={() =>
                          setDraft((prev) => {
                            if (!prev) return prev;
                            const updated = { ...prev, paymentMode: "main_propre" };
                            saveOrderDraft(updated);
                            return updated;
                          })
                        }
                      />
                      Paiement en main propre
                    </label>
                  )}
                  {draft.paymentOnline && (
                    <label className="flex items-center gap-2">
                      <input
                        type="radio"
                        name="payment-mode"
                        className="h-4 w-4 accent-[#660033]"
                        value="en_ligne"
                        checked={resolvedPaymentMode === "en_ligne"}
                        onChange={() =>
                          setDraft((prev) => {
                            if (!prev) return prev;
                            const updated = { ...prev, paymentMode: "en_ligne" };
                            saveOrderDraft(updated);
                            return updated;
                          })
                        }
                      />
                      Paiement en ligne
                    </label>
                  )}
                </div>
              ) : (
                <p className="text-red-600">
                  Aucun mode de paiement disponible.
                </p>
              )}
            </div>
          </section>

          <aside className="rounded-xl border border-neutral-200 bg-white p-6 space-y-4 h-fit">
            <h3 className="text-lg font-semibold">Totaux</h3>
            <div className="space-y-2 text-sm text-neutral-600">
              <div className="flex items-center justify-between">
                <span>Sous-total</span>
                <span>{formatAmount(subtotal)} TND</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Livraison</span>
                <span>
                  {draft.deliveryMode === "livraison"
                    ? hasFreeShipping
                      ? "Offerte"
                      : `${formatAmount(shippingAmount)} TND`
                    : "—"}
                </span>
              </div>
              <div className="flex items-center justify-between font-semibold text-neutral-900">
                <span>Total estimé</span>
                <span>{formatAmount(totalAmount)} TND</span>
              </div>
              {draft.deliveryMode === "livraison" && draft.freeShippingThreshold && (
                <p className="text-xs text-neutral-500">
                  Livraison offerte dès {formatAmount(draft.freeShippingThreshold)} TND.
                </p>
              )}
            </div>

            <button
              onClick={handleConfirm}
              disabled={isSubmitting || Boolean(hasPaymentError) || Boolean(deliveryError)}
              className="w-full rounded-lg bg-[#660033] px-4 py-2 text-sm font-medium text-white hover:bg-[#520026] disabled:opacity-60"
            >
              {isSubmitting ? "Confirmation..." : "Confirmer la commande"}
            </button>

            <button
              onClick={() => router.push(`/listing/${draft.listingId}`)}
              className="w-full rounded-lg border border-neutral-300 px-4 py-2 text-sm font-medium text-neutral-700 hover:bg-neutral-50"
            >
              Modifier la commande
            </button>
          </aside>
        </div>
      </div>
    </main>
  );
}
