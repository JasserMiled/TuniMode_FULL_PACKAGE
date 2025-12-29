import { useCallback } from "react";
import { useRouter } from "next/navigation";
import { useCart } from "@/src/context/CartContext";
import { FeedbackState } from "./useAddToCartState";

type UseAddToCartActionParams = {
  variantId: number | null;
  setFeedback: (feedback: FeedbackState) => void;
  setIsSubmitting: (isSubmitting: boolean) => void;
};

export const useAddToCartAction = ({
  variantId,
  setFeedback,
  setIsSubmitting,
}: UseAddToCartActionParams) => {
  const router = useRouter();
  const { addItem, loading } = useCart();

  const addToCart = useCallback(async () => {
    if (variantId == null) {
      setFeedback({ type: "error", message: "Veuillez choisir une variante." });
      return { ok: false };
    }

    setIsSubmitting(true);
    setFeedback(null);

    try {
      await addItem({ variantId, quantity: 1 });
      setFeedback({ type: "success", message: "Ajouté au panier" });
      return { ok: true };
    } catch (error) {
      const status = (error as { status?: number })?.status;
      if (status === 401) {
        router.push("/auth/login");
        return { ok: false, redirected: true };
      }
      if (status === 403) {
        setFeedback({ type: "error", message: "Accès refusé." });
        return { ok: false };
      }
      const message =
        (error as Error)?.message ?? "Impossible d'ajouter au panier.";
      setFeedback({ type: "error", message });
      return { ok: false };
    } finally {
      setIsSubmitting(false);
    }
  }, [addItem, router, setFeedback, setIsSubmitting, variantId]);

  return { addToCart, loading };
};
