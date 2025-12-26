"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/src/context/AuthContext";
import { useCart } from "@/src/context/CartContext";
import AppHeader from "@/src/components/AppHeader";

export default function CartPage() {
  const { user } = useAuth();
  const { items, loading, syncing, removeItem, checkoutClassic, checkoutOffer } =
    useCart();
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [offerInputs, setOfferInputs] = useState<Record<number, string>>({});
  const [submittingOfferId, setSubmittingOfferId] = useState<number | null>(null);

  const isClient = user?.role?.toLowerCase() === "client";

  const total = useMemo(() => {
    return items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  }, [items]);

  const toggleSelection = (productId: number) => {
    setSelectedIds((prev) =>
      prev.includes(productId)
        ? prev.filter((id) => id !== productId)
        : [...prev, productId]
    );
  };

  const handleCheckout = async () => {
    await checkoutClassic(selectedIds);
    setSelectedIds([]);
  };

  const handleOfferSubmit = async (productId: number) => {
    const raw = offerInputs[productId] ?? "";
    const offeredPrice = Number(raw);
    if (!Number.isFinite(offeredPrice) || offeredPrice <= 0) {
      return;
    }
    setSubmittingOfferId(productId);
    try {
      await checkoutOffer(productId, offeredPrice);
      setOfferInputs((prev) => ({ ...prev, [productId]: "" }));
      setSelectedIds((prev) => prev.filter((id) => id !== productId));
    } finally {
      setSubmittingOfferId(null);
    }
  };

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
  <main className="bg-background text-foreground min-h-screen">
      <AppHeader />
	
    <div className="max-w-6xl mx-auto px-4 py-8">
      {/* HEADER */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Votre panier</h1>
          {syncing && (
            <p className="text-sm text-gray-500">Synchronisation en cours…</p>
          )}
        </div>
        <div className="text-right">
          <p className="text-sm text-gray-500">Total estimé</p>
          <p className="text-xl font-semibold text-gray-900">
            {total.toFixed(2)} TND
          </p>
        </div>
      </div>

      <div className="mt-8 space-y-4">
        {items.length === 0 ? (
          <div className="rounded-lg border border-dashed border-gray-300 p-8 text-center text-gray-600">
            Votre panier est vide.
          </div>
        ) : (
          items.map((item) => {
            const canOffer = item.product.acceptOffers === true;

            return (
              <div
                key={item.productId}
                className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm"
              >
                <div className="flex flex-wrap items-start gap-4">
                  <input
                    type="checkbox"
                    checked={selectedIds.includes(item.productId)}
                    onChange={() => toggleSelection(item.productId)}
                    className="mt-1 h-4 w-4 accent-primary"
                  />
                  {item.product.imageUrl ? (
                    <img
                      src={item.product.imageUrl}
                      alt={item.product.title}
                      className="h-20 w-20 rounded-md object-cover"
                    />
                  ) : (
                    <div className="h-20 w-20 rounded-md bg-gray-100" />
                  )}
                  <div className="flex-1">
                    <h2 className="text-lg font-semibold text-gray-900">
                      {item.product.title}
                    </h2>
                    <p className="text-sm text-gray-500">
                      Quantité : {item.quantity}
                    </p>
                    <p className="text-sm text-gray-500">
                      Prix unitaire : {item.price.toFixed(2)} TND
                    </p>
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <button
                      type="button"
                      onClick={() => removeItem(item.productId)}
                      className="text-sm text-gray-500 hover:text-red-600"
                      disabled={loading}
                    >
                      Retirer
                    </button>
                    <div className="text-right">
                      <p className="text-sm text-gray-500">Total</p>
                      <p className="text-base font-semibold text-gray-900">
                        {(item.price * item.quantity).toFixed(2)} TND
                      </p>
                    </div>
                  </div>
                </div>
{(() => {
  console.log("[Cart][Offer Debug]", {
    productId: item.productId,
    acceptOffers: item.product.acceptOffers,
    canOffer,
    selectedIds,
    selectedCount: selectedIds.length,
  });
  return null;
})()}
                {canOffer && (
                  <div className="mt-4 flex flex-wrap items-center gap-3">
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        min="1"
                        step="0.01"
                        value={offerInputs[item.productId] ?? ""}
                        onChange={(event) =>
                          setOfferInputs((prev) => ({
                            ...prev,
                            [item.productId]: event.target.value,
                          }))
                        }
                        placeholder="Prix proposé"
                        className="w-32 rounded-md border border-gray-200 px-3 py-2 text-sm"
                        disabled={selectedIds.length > 0}
                      />
                      <button
                        type="button"
                        onClick={() => handleOfferSubmit(item.productId)}
                        className="rounded-md border border-primary px-3 py-2 text-sm font-medium text-primary transition hover:bg-primary hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
                        disabled={
                          selectedIds.length > 0 ||
                          submittingOfferId === item.productId
                        }
                      >
                        Faire une offre
                      </button>
                    </div>
                    {selectedIds.length > 0 && (
                      <p className="text-xs text-gray-500">
                        Terminez la commande classique avant d'envoyer une offre.
                      </p>
                    )}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      <div className="mt-8 flex items-center justify-between">
        <p className="text-sm text-gray-500">
          Sélectionnez les articles à commander.
        </p>
        <button
          type="button"
          onClick={handleCheckout}
          disabled={selectedIds.length === 0 || loading}
          className="rounded-md bg-primary px-6 py-3 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50"
        >
          Commander
        </button>
      </div>
	      </div>
    </main>
  );
}
