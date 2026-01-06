import { useCallback } from "react";
import { useMutation } from "@tanstack/react-query";
import { Listing } from "@/src/models/Listing";
import { ordersClient } from "@/src/services/ordersClient";
import {
  requiresColor,
  requiresSize,
  validateDelivery,
} from "@/src/orders/components/OrderModal/domain/orderRules";

type UseOrderSubmissionParams = {
  listing: Listing | undefined;
  selectedVariantId: number | null;
  orderQuantity: number;
  selectedSize: string | null;
  selectedColor: string | null;
  deliveryMode: "retrait" | "livraison" | "";
  deliveryAddress: string;
  deliveryPhone: string;
  paymentMode: "main_propre" | "en_ligne";
  unitPrice: number;
  isListingCommandable: boolean;
  onSuccess: () => void;
  onError: (message: string | null) => void;
};

export const useOrderSubmission = ({
  listing,
  selectedVariantId,
  orderQuantity,
  selectedSize,
  selectedColor,
  deliveryMode,
  deliveryAddress,
  deliveryPhone,
  paymentMode,
  unitPrice,
  isListingCommandable,
  onSuccess,
  onError,
}: UseOrderSubmissionParams) => {
  const mutation = useMutation({
    mutationFn: async () => {
      if (selectedVariantId == null) {
        throw new Error("Cette variante n'est pas disponible pour commande.");
      }

      return ordersClient.createOrder({
        variantId: selectedVariantId,
        quantity: orderQuantity,
        receptionMode: deliveryMode,
        paymentMode,
        shippingAddress:
          deliveryMode === "livraison" ? deliveryAddress : undefined,
        phone: deliveryMode === "livraison" ? deliveryPhone : undefined,
      });
    },
    onSuccess,
    onError: (error) => {
      onError(
        error instanceof Error
          ? error.message
          : "Impossible de passer la commande."
      );
    },
  });

  const submit = useCallback(() => {
    if (!listing) return;

    if (requiresSize(listing) && !selectedSize) {
      onError("Merci de sélectionner une taille.");
      return;
    }

    if (requiresColor(listing) && !selectedColor) {
      onError("Merci de sélectionner une couleur.");
      return;
    }

    if (selectedVariantId == null) {
      onError("Cette variante n'est pas disponible pour commande.");
      return;
    }

    if (!isListingCommandable || unitPrice <= 0) {
      onError("Cette annonce n'est pas disponible pour commande.");
      return;
    }

    const deliveryValidation = validateDelivery(
      deliveryMode,
      deliveryAddress,
      deliveryPhone
    );
    if (!deliveryValidation.ok) {
      onError(deliveryValidation.message ?? null);
      return;
    }

    onError(null);
    mutation.mutate();
  }, [
    listing,
    selectedSize,
    selectedColor,
    selectedVariantId,
    orderQuantity,
    isListingCommandable,
    unitPrice,
    deliveryMode,
    deliveryAddress,
    deliveryPhone,
    paymentMode,
    onError,
    mutation,
  ]);

  return {
    submit,
    isSubmitting: mutation.isPending,
  };
};
