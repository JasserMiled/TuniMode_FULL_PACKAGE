"use client";

import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import Button from "@/src/components/Button";
import { useCart } from "@/src/context/CartContext";
import { User } from "@/src/models/User";
import { sanitizeText } from "@/src/utils/sanitize";

type AddToCartButtonProps = {
  variantId: number | null;
  sellerId: number;
  currentUser: User | null;
  sizes?: string[] | null;
  colors?: string[] | null;
  selectedSize: string | null;
  selectedColor: string | null;
  onSelectSize: (size: string | null) => void;
  onSelectColor: (color: string | null) => void;
};

type FeedbackState = {
  type: "success" | "error";
  message: string;
} | null;

export default function AddToCartButton({
  variantId,
  sellerId,
  currentUser,
  sizes,
  colors,
  selectedSize,
  selectedColor,
  onSelectSize,
  onSelectColor,
}: AddToCartButtonProps) {
  const router = useRouter();
  const { addItem, loading } = useCart();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<FeedbackState>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalError, setModalError] = useState<string | null>(null);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  const isClient = currentUser?.role?.toLowerCase() === "client";

  const isSameSeller = useMemo(() => {
    if (!currentUser) return false;
    return (
      currentUser.sellerId === sellerId ||
      currentUser.id === sellerId
    );
  }, [currentUser, sellerId]);

  if (!isClient) return null;

  const sanitizedSizes = sizes?.map((size) => ({
    raw: size,
    label: sanitizeText(size),
  }));
  const sanitizedColors = colors?.map((color) => ({
    raw: color,
    label: sanitizeText(color),
  }));
  const requiresSize = Boolean(sanitizedSizes?.length);
  const requiresColor = Boolean(sanitizedColors?.length);
  const hasOptions = requiresSize || requiresColor;

  const handleAddToCart = async () => {
    if (isSameSeller || isSubmitting || loading) return;
    if (variantId == null) {
      setFeedback({ type: "error", message: "Veuillez choisir une variante." });
      return;
    }
    setIsSubmitting(true);
    setFeedback(null);

    try {
      // ✅ Le panier travaille uniquement avec variantId.
      await addItem({ variantId, quantity: 1 });
      setFeedback({ type: "success", message: "Ajouté au panier" });
      setTimeout(() => setFeedback(null), 2000);
    } catch (error) {
      const status = (error as { status?: number })?.status;
      if (status === 401) {
        router.push("/auth/login");
        return;
      }
      if (status === 403) {
        setFeedback({ type: "error", message: "Accès refusé." });
        return;
      }
      const message =
        (error as Error)?.message ?? "Impossible d'ajouter au panier.";
      setFeedback({ type: "error", message });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleOpen = () => {
    if (isSameSeller || isSubmitting || loading) return;
    if (!hasOptions) {
      void handleAddToCart();
      return;
    }
    setModalError(null);
    setIsModalOpen(true);
  };

  const handleConfirm = async () => {
    if (requiresSize && !selectedSize) {
      setModalError("Merci de sélectionner une taille.");
      return;
    }
    if (requiresColor && !selectedColor) {
      setModalError("Merci de sélectionner une couleur.");
      return;
    }
    if (variantId == null) {
      setModalError("Variante indisponible pour cette sélection.");
      return;
    }
    setModalError(null);
    await handleAddToCart();
    setIsModalOpen(false);
  };

  const disabled =
    isSameSeller || isSubmitting || loading || (!hasOptions && variantId == null);

  return (
    <div className="space-y-2">
      <Button
        size="md"
        onClick={handleOpen}
        disabled={disabled}
        className="
          w-full py-3
          !bg-[#0B6B2E] hover:!bg-[#095724]
          !text-white
        "
        style={{ opacity: disabled ? 0.6 : 1 }}
      >
        {isSubmitting ? "Ajout..." : "Ajouter au panier"}
      </Button>
      {isSameSeller && (
        <p className="text-xs text-gray-500">
          Vous ne pouvez pas ajouter vos propres articles.
        </p>
      )}
      {!hasOptions && !variantId && (
        <p className="text-xs text-red-600">
          Variante introuvable pour cet article.
        </p>
      )}
      {feedback && (
        <p
          className={`text-sm ${
            feedback.type === "success" ? "text-green-600" : "text-red-600"
          }`}
        >
          {feedback.message}
        </p>
      )}
      {isModalOpen &&
        isMounted &&
        createPortal(
          <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/40 p-4">
            <div className="w-full max-w-lg rounded-2xl border border-gray-200 bg-white shadow-xl">
              <div className="flex items-center justify-between border-b px-6 py-4">
                <h3 className="text-lg font-semibold">Ajouter au panier</h3>
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="text-2xl leading-none hover:text-red-600"
                  aria-label="Fermer"
                >
                  ×
                </button>
              </div>

              <div className="space-y-5 p-6">
                {requiresSize && (
                  <div className="space-y-2">
                    <p className="text-sm font-medium">Taille</p>
                    <div className="flex flex-wrap gap-2">
                      {sanitizedSizes?.map((size) => (
                        <button
                          key={size.raw}
                          type="button"
                          onClick={() => onSelectSize(size.raw)}
                          className={`rounded-lg border px-4 py-2 text-sm font-medium transition ${
                            selectedSize === size.raw
                              ? "border-blue-500 bg-blue-50 text-blue-700"
                              : "border-gray-300 bg-white text-gray-700 hover:border-gray-400"
                          }`}
                        >
                          {size.label}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {requiresColor && (
                  <div className="space-y-2">
                    <p className="text-sm font-medium">Couleur</p>
                    <div className="flex flex-wrap gap-2">
                      {sanitizedColors?.map((color) => (
                        <button
                          key={color.raw}
                          type="button"
                          onClick={() => onSelectColor(color.raw)}
                          className={`rounded-lg border px-4 py-2 text-sm font-medium transition ${
                            selectedColor === color.raw
                              ? "border-blue-500 bg-blue-50 text-blue-700"
                              : "border-gray-300 bg-white text-gray-700 hover:border-gray-400"
                          }`}
                        >
                          {color.label}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {modalError && <p className="text-sm text-red-600">{modalError}</p>}

                <div className="flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="rounded-lg border border-gray-300 px-4 py-2 hover:bg-gray-100"
                  >
                    Annuler
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleConfirm()}
                    disabled={isSubmitting}
                    className="rounded-lg bg-green-600 px-5 py-2 font-medium text-white hover:bg-green-700 disabled:opacity-60"
                  >
                    {isSubmitting ? "Ajout..." : "Ajouter"}
                  </button>
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
