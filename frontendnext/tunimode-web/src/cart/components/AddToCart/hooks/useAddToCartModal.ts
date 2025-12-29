import { useCallback, useEffect, useState } from "react";

type ValidationParams = {
  requiresSize: boolean;
  requiresColor: boolean;
  selectedSize: string | null;
  selectedColor: string | null;
  variantId: number | null;
};

export const useAddToCartModal = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [modalError, setModalError] = useState<string | null>(null);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  const openModal = useCallback(() => {
    setModalError(null);
    setIsOpen(true);
  }, []);

  const closeModal = useCallback(() => {
    setIsOpen(false);
  }, []);

  const validateSelection = useCallback(
    ({
      requiresSize,
      requiresColor,
      selectedSize,
      selectedColor,
      variantId,
    }: ValidationParams) => {
      if (requiresSize && !selectedSize) {
        setModalError("Merci de sélectionner une taille.");
        return false;
      }
      if (requiresColor && !selectedColor) {
        setModalError("Merci de sélectionner une couleur.");
        return false;
      }
      if (variantId == null) {
        setModalError("Variante indisponible pour cette sélection.");
        return false;
      }
      setModalError(null);
      return true;
    },
    []
  );

  return {
    isOpen,
    isMounted,
    modalError,
    setModalError,
    openModal,
    closeModal,
    validateSelection,
  };
};
