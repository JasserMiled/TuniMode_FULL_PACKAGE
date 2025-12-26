"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Button from "@/src/components/Button";
import { useCart } from "@/src/context/CartContext";
import { User } from "@/src/models/User";

type AddToCartButtonProps = {
  productId: number;
  sellerId: number;
  price: number;
  currentUser: User | null;
  selectedSize: string | null;
  selectedColor: string | null;
  requiresSize: boolean;
  requiresColor: boolean;
};

type FeedbackState = {
  type: "success" | "error";
  message: string;
} | null;

export default function AddToCartButton({
  productId,
  sellerId,
  price,
  currentUser,
  selectedSize,
  selectedColor,
  requiresSize,
  requiresColor,
}: AddToCartButtonProps) {
  const router = useRouter();
  const { addItem, loading } = useCart();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<FeedbackState>(null);

  const isClient = currentUser?.role?.toLowerCase() === "client";

  const isSameSeller = useMemo(() => {
    if (!currentUser) return false;
    return (
      currentUser.sellerId === sellerId ||
      currentUser.id === sellerId
    );
  }, [currentUser, sellerId]);

  if (!isClient) return null;

  const isSizeMissing = requiresSize && !selectedSize;
  const isColorMissing = requiresColor && !selectedColor;
  const selectionMissing = isSizeMissing || isColorMissing;
  const selectionMessage = isSizeMissing && isColorMissing
    ? "Sélectionnez une taille et une couleur avant d'ajouter au panier."
    : isSizeMissing
    ? "Sélectionnez une taille avant d'ajouter au panier."
    : isColorMissing
    ? "Sélectionnez une couleur avant d'ajouter au panier."
    : null;

  const handleClick = async () => {
    if (isSameSeller || isSubmitting || loading || selectionMissing) return;
    setIsSubmitting(true);
    setFeedback(null);

    try {
      await addItem({ productId, sellerId, price, quantity: 1 });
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

  const disabled = isSameSeller || isSubmitting || loading || selectionMissing;

  return (
    <div className="space-y-2">
      <Button
        size="md"
        onClick={handleClick}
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
      {selectionMessage && (
        <p className="text-xs text-red-600">{selectionMessage}</p>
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
    </div>
  );
}
