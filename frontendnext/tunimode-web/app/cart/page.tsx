"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/src/context/AuthContext";
import { useCart } from "@/src/context/CartContext";
import AppHeader from "@/src/components/AppHeader";
import ListingCard from "@/src/components/ListingCard";

export default function CartPage() {
  const { user } = useAuth();
  const {
    items,
    loading,
    syncing,
    removeItem,
    updateItemQuantity,
    checkoutClassic,
    checkoutOffer,
  } = useCart();
  const [selectedVariantIds, setSelectedVariantIds] = useState<number[]>([]);
  const [offerInputs, setOfferInputs] = useState<Record<number, string>>({});
  const [submittingVariantId, setSubmittingVariantId] = useState<number | null>(
    null
  );
  const [deliveryModes, setDeliveryModes] = useState<
    Record<number, "retrait" | "livraison" | "">
  >({});
  const [deliveryAddresses, setDeliveryAddresses] = useState<
    Record<number, string>
  >({});
  const [deliveryPhones, setDeliveryPhones] = useState<Record<number, string>>(
    {}
  );
  const [useProfileContact, setUseProfileContact] = useState<
    Record<number, boolean>
  >({});
  const [showConfirmation, setShowConfirmation] = useState(false);

  const isClient = user?.role?.toLowerCase() === "client";
  const hasProfileContact = Boolean(user?.address || user?.phone);

  const total = useMemo(() => {
    return items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  }, [items]);

  const selectedItems = useMemo(
    () => items.filter((item) => selectedVariantIds.includes(item.variantId)),
    [items, selectedVariantIds]
  );
  const selectedTotal = useMemo(
    () =>
      selectedItems.reduce(
        (sum, item) => sum + item.price * item.quantity,
        0
      ),
    [selectedItems]
  );

  const getItemDeliveryErrors = (variantId: number) => {
    const mode = deliveryModes[variantId];
    if (!mode) {
      return "Veuillez sélectionner un mode de livraison.";
    }
    if (mode === "livraison") {
      const address = (deliveryAddresses[variantId] ?? "").trim();
      const phone = (deliveryPhones[variantId] ?? "").trim();
      if (!address || !phone) {
        return "Adresse et téléphone requis pour la livraison.";
      }
    }
    return null;
  };

  const hasDeliveryErrors = selectedItems.some(
    (item) => getItemDeliveryErrors(item.variantId) !== null
  );

  const toggleSelection = (variantId: number) => {
    setSelectedVariantIds((prev) =>
      prev.includes(variantId)
        ? prev.filter((id) => id !== variantId)
        : [...prev, variantId]
    );
  };

  useEffect(() => {
    if (selectedVariantIds.length === 0) {
      setShowConfirmation(false);
    }
  }, [selectedVariantIds]);

  const handleProceedToConfirmation = () => {
    if (hasDeliveryErrors) {
      alert(
        "Veuillez sélectionner un mode de livraison pour chaque article et renseigner l'adresse/téléphone si nécessaire."
      );
      return;
    }
    setShowConfirmation(true);
  };

  const handleConfirmCheckout = async () => {
    await checkoutClassic(selectedVariantIds);
    setSelectedVariantIds([]);
    setShowConfirmation(false);
  };

  const handleOfferSubmit = async (variantId: number) => {
    const raw = offerInputs[variantId] ?? "";
    const offeredPrice = Number(raw);

    const item = items.find((i) => i.variantId === variantId);
    if (!item) return;

    const deliveryError = getItemDeliveryErrors(variantId);
    if (deliveryError) {
      alert(
        "Veuillez sélectionner un mode de livraison et renseigner l'adresse/téléphone si nécessaire avant de faire une offre."
      );
      return;
    }

    const totalArticle = item.price * item.quantity;
    const minOffer = totalArticle * 0.7;
    const maxOffer = totalArticle;

    if (
      !Number.isFinite(offeredPrice) ||
      offeredPrice < minOffer ||
      offeredPrice > maxOffer
    ) {
      alert(
        `Le prix proposé doit être compris entre ${minOffer.toFixed(
          2
        )} TND et ${maxOffer.toFixed(2)} TND`
      );
      return;
    }

    setSubmittingVariantId(variantId);
    try {
      await checkoutOffer(variantId, offeredPrice);
      setOfferInputs((prev) => ({ ...prev, [variantId]: "" }));
      setSelectedVariantIds((prev) => prev.filter((id) => id !== variantId));
    } finally {
      setSubmittingVariantId(null);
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
      {showConfirmation ? (
        <div className="mt-8 space-y-6">
          <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
            <h2 className="text-xl font-semibold text-gray-900">
              Résumé de votre commande
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Vérifiez les articles, tailles, couleurs et modes de livraison
              avant confirmation.
            </p>
            <div className="mt-6 space-y-4">
              {selectedItems.map((item) => {
                const deliveryMode = deliveryModes[item.variantId];
                const address = deliveryAddresses[item.variantId];
                const phone = deliveryPhones[item.variantId];
                return (
                  <div
                    key={item.variantId}
                    className="rounded-lg border border-gray-100 bg-gray-50 p-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <div>
                        <h3 className="text-base font-semibold text-gray-900">
                          {item.product.title}
                        </h3>
                        <p className="text-sm text-gray-600">
                          Quantité : {item.quantity}
                        </p>
                        {(item.variant?.color || item.variant?.size) && (
                          <p className="text-sm text-gray-600">
                            {item.variant?.color && (
                              <span>Couleur : {item.variant.color}</span>
                            )}
                            {item.variant?.color && item.variant?.size && (
                              <span className="px-1">•</span>
                            )}
                            {item.variant?.size && (
                              <span>Taille : {item.variant.size}</span>
                            )}
                          </p>
                        )}
                        <p className="text-sm text-gray-600">
                          Mode de livraison :{" "}
                          {deliveryMode === "livraison"
                            ? "Livraison"
                            : "Retrait"}
                        </p>
                        {deliveryMode === "livraison" && (
                          <div className="mt-2 text-sm text-gray-600">
                            <p>Adresse : {address}</p>
                            <p>Téléphone : {phone}</p>
                          </div>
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
            <div className="mt-6 flex items-center justify-between border-t border-gray-200 pt-4">
              <p className="text-sm text-gray-500">Total sélection</p>
              <p className="text-lg font-semibold text-gray-900">
                {selectedTotal.toFixed(2)} TND
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setShowConfirmation(false)}
              className="rounded-md border border-gray-200 px-6 py-3 text-sm font-semibold text-gray-700"
            >
              Modifier la commande
            </button>
            <button
              type="button"
              onClick={handleConfirmCheckout}
              disabled={loading || hasDeliveryErrors}
              className="rounded-md bg-primary px-6 py-3 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50"
            >
              Confirmer la commande
            </button>
          </div>
        </div>
      ) : (
        <>
          <div className="mt-8 space-y-4">
            {items.length === 0 ? (
              <div className="rounded-lg border border-dashed border-gray-300 p-8 text-center text-gray-600">
                Votre panier est vide.
              </div>
            ) : (
              items.map((item) => {
                const canOffer = item.product.acceptOffers === true;
                const totalArticle = item.price * item.quantity;
                const minOffer = totalArticle * 0.7;
                const maxOffer = totalArticle;
                const offeredValue = Number(offerInputs[item.variantId]);
                const isOfferValid =
                  Number.isFinite(offeredValue) &&
                  offeredValue >= minOffer &&
                  offeredValue <= maxOffer;
                const deliveryMode = deliveryModes[item.variantId] ?? "";
                const deliveryError = getItemDeliveryErrors(item.variantId);
                const deliveryOptions = [
                  { value: "retrait", label: "Retrait" },
                  ...(item.product.deliveryAvailable
                    ? [{ value: "livraison", label: "Livraison" }]
                    : []),
                ];
                return (
                  <div
                    key={item.variantId}
                    className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm"
                  >
                    <div className="flex flex-wrap items-start gap-4">
                      <input
                        type="checkbox"
                        checked={selectedVariantIds.includes(item.variantId)}
                        onChange={() => toggleSelection(item.variantId)}
                        className="mt-1 h-4 w-4 accent-primary"
                      />
                      <div className="w-[100px] shrink-0">
                        <ListingCard listing={item.product} compact />
                      </div>
                      <div className="flex-1">
                        <h2 className="text-lg font-semibold text-gray-900">
                          {item.product.title}
                        </h2>
                        <div className="mt-1 flex flex-wrap items-center gap-2 text-sm text-gray-500">
                          <span>Quantité :</span>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() =>
                                updateItemQuantity(
                                  item.variantId,
                                  item.quantity - 1
                                )
                              }
                              className="flex h-7 w-7 items-center justify-center rounded-full border border-gray-200 text-gray-700 transition hover:border-primary hover:text-primary disabled:cursor-not-allowed disabled:opacity-50"
                              disabled={loading || item.quantity <= 1}
                              aria-label={`Réduire la quantité de ${item.product.title}`}
                            >
                              −
                            </button>
                            <span className="min-w-[24px] text-center font-medium text-gray-900">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                updateItemQuantity(
                                  item.variantId,
                                  item.quantity + 1
                                )
                              }
                              className="flex h-7 w-7 items-center justify-center rounded-full border border-gray-200 text-gray-700 transition hover:border-primary hover:text-primary disabled:cursor-not-allowed disabled:opacity-50"
                              disabled={loading}
                              aria-label={`Augmenter la quantité de ${item.product.title}`}
                            >
                              +
                            </button>
                          </div>
                        </div>
                        <p className="text-sm text-gray-500">
                          Prix unitaire : {item.price.toFixed(2)} TND
                        </p>
                        {(item.variant?.color || item.variant?.size) && (
                          <p className="text-sm text-gray-500">
                            {item.variant?.color && (
                              <span>Couleur : {item.variant.color}</span>
                            )}
                            {item.variant?.color && item.variant?.size && (
                              <span className="px-1">•</span>
                            )}
                            {item.variant?.size && (
                              <span>Taille : {item.variant.size}</span>
                            )}
                          </p>
                        )}
                        <div className="mt-3 space-y-2">
                          <label className="block text-sm font-medium text-gray-700">
                            Mode de livraison
                          </label>
                          <select
                            value={deliveryMode}
                            onChange={(event) => {
                              const nextValue = event.target.value as
                                | "retrait"
                                | "livraison"
                                | "";
                              setDeliveryModes((prev) => ({
                                ...prev,
                                [item.variantId]: nextValue,
                              }));
                            }}
                            className="w-full max-w-xs rounded-md border border-gray-300 px-3 py-2 text-sm"
                          >
                            <option value="" disabled>
                              Sélectionner un mode
                            </option>
                            {deliveryOptions.map((option) => (
                              <option key={option.value} value={option.value}>
                                {option.label}
                              </option>
                            ))}
                          </select>
                          {deliveryMode === "livraison" && (
                            <div className="space-y-3 rounded-lg border border-gray-200 bg-gray-50 p-3">
                              <div className="space-y-1">
                                <label className="block text-sm font-medium">
                                  Adresse
                                </label>
                                <input
                                  type="text"
                                  value={deliveryAddresses[item.variantId] ?? ""}
                                  onChange={(event) =>
                                    setDeliveryAddresses((prev) => ({
                                      ...prev,
                                      [item.variantId]: event.target.value,
                                    }))
                                  }
                                  placeholder="Saisissez votre adresse"
                                  className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
                                />
                              </div>
                              <div className="space-y-1">
                                <label className="block text-sm font-medium">
                                  Téléphone
                                </label>
                                <input
                                  type="tel"
                                  value={deliveryPhones[item.variantId] ?? ""}
                                  onChange={(event) =>
                                    setDeliveryPhones((prev) => ({
                                      ...prev,
                                      [item.variantId]: event.target.value,
                                    }))
                                  }
                                  placeholder="Saisissez votre numéro"
                                  className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
                                />
                              </div>
                              {hasProfileContact && (
                                <label className="flex items-center gap-2 text-sm text-gray-600">
                                  <input
                                    type="checkbox"
                                    checked={
                                      useProfileContact[item.variantId] ?? false
                                    }
                                    onChange={(event) => {
                                      const checked = event.target.checked;
                                      setUseProfileContact((prev) => ({
                                        ...prev,
                                        [item.variantId]: checked,
                                      }));
                                      if (checked) {
                                        setDeliveryAddresses((prev) => ({
                                          ...prev,
                                          [item.variantId]: user?.address ?? "",
                                        }));
                                        setDeliveryPhones((prev) => ({
                                          ...prev,
                                          [item.variantId]: user?.phone ?? "",
                                        }));
                                      }
                                    }}
                                  />
                                  <span>
                                    Utiliser l'adresse et le téléphone du profil
                                  </span>
                                </label>
                              )}
                            </div>
                          )}
                          {selectedVariantIds.includes(item.variantId) &&
                            deliveryError && (
                              <p className="text-sm text-red-600">
                                {deliveryError}
                              </p>
                            )}
                        </div>
                      </div>
                      <div className="flex flex-col items-end gap-2">
                        <button
                          type="button"
                          onClick={() => removeItem(item.variantId)}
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

                    {canOffer && (
                      <div className="mt-4 flex flex-wrap items-center gap-3">
                        <div className="flex flex-col gap-1">
                          <div className="flex items-center gap-2">
                            <input
                              type="number"
                              step="0.01"
                              min={minOffer.toFixed(2)}
                              max={maxOffer.toFixed(2)}
                              value={offerInputs[item.variantId] ?? ""}
                              onChange={(event) =>
                                setOfferInputs((prev) => ({
                                  ...prev,
                                  [item.variantId]: event.target.value,
                                }))
                              }
                              placeholder="Prix proposé"
                              className={`w-32 rounded-md border px-3 py-2 text-sm ${
                                offeredValue > 0 && !isOfferValid
                                  ? "border-red-500"
                                  : "border-gray-200"
                              }`}
                              disabled={selectedVariantIds.length > 0}
                            />

                            <button
                              type="button"
                              onClick={() => handleOfferSubmit(item.variantId)}
                              disabled={
                                !isOfferValid ||
                                selectedVariantIds.length > 0 ||
                                submittingVariantId === item.variantId
                              }
                              className="rounded-md border border-primary px-3 py-2 text-sm font-medium text-primary transition hover:bg-primary hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
                            >
                              Faire une offre
                            </button>
                          </div>

                          {/* ℹ️ MESSAGE D’AIDE */}
                          <p className="text-xs text-gray-500">
                            Offre autorisée entre {minOffer.toFixed(2)} TND et{" "}
                            {maxOffer.toFixed(2)} TND
                          </p>
                        </div>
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
              onClick={handleProceedToConfirmation}
              disabled={
                selectedVariantIds.length === 0 || loading || hasDeliveryErrors
              }
              className="rounded-md bg-primary px-6 py-3 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50"
            >
              Commander
            </button>
          </div>
        </>
      )}
     	      </div>
    </main>
  );
}
