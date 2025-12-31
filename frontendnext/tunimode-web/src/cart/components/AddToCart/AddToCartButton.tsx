"use client";

import { User } from "@/src/models/User";
import { AddToCartFeedback } from "./AddToCartFeedback";
import { AddToCartModal } from "./AddToCartModal";
import { AddToCartTrigger } from "./AddToCartTrigger";
import { sanitizeOptions } from "./domain/cartRules";
import { sanitizeColorOptions } from "@/src/domain/colorOptions";
import { useAddToCartAction } from "./hooks/useAddToCartAction";
import { useAddToCartModal } from "./hooks/useAddToCartModal";
import { useAddToCartPermissions } from "./hooks/useAddToCartPermissions";
import { useAddToCartState } from "./hooks/useAddToCartState";
import type { Color } from "@/src/models/Color";

type AddToCartButtonProps = {
  variantId: number | null;
  sellerId: number;
  currentUser: User | null;
  sizes?: string[] | null;
  colors?: Color[] | null;
  selectedSize: string | null;
  selectedColor: string | null;
  onSelectSize: (size: string | null) => void;
  onSelectColor: (color: string | null) => void;
};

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
  const {
    selectedSize: resolvedSize,
    selectedColor: resolvedColor,
    setSelectedSize,
    setSelectedColor,
    feedback,
    setFeedback,
    isSubmitting,
    setIsSubmitting,
  } = useAddToCartState({
    selectedSize,
    selectedColor,
    onSelectSize,
    onSelectColor,
  });

  const { addToCart, loading } = useAddToCartAction({
    variantId,
    setFeedback,
    setIsSubmitting,
  });

  const {
    canRender,
    isSameSeller,
    hasOptions,
    requiresSize,
    requiresColor,
    isDisabled,
  } = useAddToCartPermissions({
    currentUser,
    sellerId,
    variantId,
    sizes,
    colors,
    loading,
    isSubmitting,
  });

  const {
    isOpen,
    isMounted,
    modalError,
    openModal,
    closeModal,
    validateSelection,
  } = useAddToCartModal();

  const sizeOptions = sanitizeOptions(sizes);
  const colorOptions = sanitizeColorOptions(colors ?? []);

  // 👤 vendeur => caché
  if (!canRender) return null;

  const redirectToLogin = () => {
    window.location.href = "/auth/login";
  };

  const handleTrigger = () => {
    // guest => visible mais login obligatoire
    if (!currentUser) {
      redirectToLogin();
      return;
    }

    if (hasOptions) {
      openModal();
      return;
    }

    void addToCart();
  };

  const handleConfirm = async () => {
    if (!currentUser) {
      redirectToLogin();
      return;
    }

    const isValid = validateSelection({
      requiresSize,
      requiresColor,
      selectedSize: resolvedSize,
      selectedColor: resolvedColor,
      variantId,
    });

    if (!isValid) return;

    await addToCart();
    closeModal();
  };

  const showMissingVariant = !hasOptions && variantId == null;

  return (
    <div className="space-y-2">
      <AddToCartTrigger
        onClick={handleTrigger}
        disabled={isDisabled}
        isSubmitting={isSubmitting}
      />
      <AddToCartFeedback
        feedback={feedback}
        isSameSeller={isSameSeller}
        showMissingVariant={showMissingVariant}
      />
      <AddToCartModal
        isOpen={isOpen}
        isMounted={isMounted}
        requiresSize={requiresSize}
        requiresColor={requiresColor}
        sizeOptions={sizeOptions}
        colorOptions={colorOptions}
        selectedSize={resolvedSize}
        selectedColor={resolvedColor}
        modalError={modalError}
        isSubmitting={isSubmitting}
        onClose={closeModal}
        onConfirm={() => void handleConfirm()}
        onSelectSize={setSelectedSize}
        onSelectColor={setSelectedColor}
      />
    </div>
  );
}
