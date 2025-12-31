import { useMemo, useState } from "react";
import type { FormEvent } from "react";
import { useRouter } from "next/navigation";
import { useMutation } from "@tanstack/react-query";
import { Listing } from "@/src/models/Listing";
import { offersClient } from "@/src/services/offersClient";
import { OrderFormState } from "@/src/hooks/listing-detail/useOrderFlow";
import { User } from "@/src/models/User";
import {
  computeDefaultTotal,
  computeMinimumTotal,
  isPriceValid,
  requiresColor,
  requiresSize,
  validateDelivery,
} from "@/src/offers/components/OfferModal/domain/offerRules";

type UseOfferFlowParams = {
  listing: Listing | undefined;
  unitPrice: number;
  selectedSize: string | null;
  selectedColor: string | null;
  isListingCommandable: boolean;
  user: User | null;
  isClient: boolean;
  onRequireAuth: () => void;
  formState: OrderFormState;
};

export const useOfferFlow = ({
  listing,
  unitPrice,
  selectedSize,
  selectedColor,
  isListingCommandable,
  user,
  isClient,
  onRequireAuth,
  formState,
}: UseOfferFlowParams) => {
  const router = useRouter();
  const [isOfferModalOpen, setIsOfferModalOpen] = useState(false);
  const [proposedTotalAmount, setProposedTotalAmount] = useState(0);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const canAcceptOffers = listing?.acceptOffers ?? true;

  const openOfferModal = () => {
    if (!user) {
      onRequireAuth();
      return;
    }

    if (!isClient) {
      setErrorMessage("Seuls les clients peuvent passer une commande.");
      return;
    }

    if (!isListingCommandable || formState.orderQuantity <= 0) {
      setErrorMessage("Cette annonce n'est pas disponible pour une offre.");
      return;
    }

    if (!canAcceptOffers) {
      setErrorMessage("Le vendeur n'accepte pas les offres pour cette annonce.");
      return;
    }

    const defaultDeliveryMode: "retrait" | "livraison" =
      listing?.pickupOnSite
        ? "retrait"
        : listing?.deliveryAvailable
          ? "livraison"
          : "retrait";
    const initialQuantity = 1;
    formState.setOrderQuantity(initialQuantity);
    formState.setDeliveryMode(defaultDeliveryMode);
    formState.toggleProfileContact(false);
    formState.setDeliveryAddress(user?.address ?? "");
    formState.setDeliveryPhone(user?.phone ?? "");
    setErrorMessage(null);
    setProposedTotalAmount(computeDefaultTotal(unitPrice, initialQuantity));
    setIsOfferModalOpen(true);
  };

  const createOfferMutation = useMutation({
    mutationFn: async (normalizedProposed: number) => {
      if (!listing) {
        throw new Error("Annonce introuvable.");
      }
      return offersClient.createOffer({
        productId: listing.id,
        colorId: selectedColor ? Number(selectedColor) : null,
        price: Number(normalizedProposed.toFixed(2)),
      });
    },
    onSuccess: () => {
      setIsOfferModalOpen(false);
      router.push("/orders?tab=offers");
    },
    onError: (error) => {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Impossible de passer la commande."
      );
    },
  });

  const handleSubmitOffer = (event: FormEvent) => {
    event.preventDefault();
    if (!listing) return;

    if (requiresSize(listing) && !selectedSize) {
      setErrorMessage("Merci de sélectionner une taille.");
      return;
    }

    if (requiresColor(listing) && !selectedColor) {
      setErrorMessage("Merci de sélectionner une couleur.");
      return;
    }

    if (!isListingCommandable || formState.orderQuantity <= 0) {
      setErrorMessage("Cette annonce n'est pas disponible pour une offre.");
      return;
    }

    const deliveryValidation = validateDelivery(
      formState.deliveryMode,
      formState.deliveryAddress,
      formState.deliveryPhone
    );
    if (!deliveryValidation.ok) {
      setErrorMessage(deliveryValidation.message ?? null);
      return;
    }

    const normalizedProposed = Number(proposedTotalAmount);
    if (!Number.isFinite(normalizedProposed) || normalizedProposed <= 0) {
      setErrorMessage("Merci de saisir un prix proposé valide.");
      return;
    }

    if (!isPriceValid(normalizedProposed, minimumOfferAmount, defaultTotalAmount)) {
      setErrorMessage(
        "Le prix proposé ne peut pas être inférieur à 70% du prix total de la commande."
      );
      return;
    }

    setErrorMessage(null);
    createOfferMutation.mutate(normalizedProposed);
  };

  const defaultTotalAmount = useMemo(
    () => computeDefaultTotal(unitPrice, formState.orderQuantity),
    [unitPrice, formState.orderQuantity]
  );
  const minimumOfferAmount = useMemo(
    () => computeMinimumTotal(defaultTotalAmount),
    [defaultTotalAmount]
  );

  return {
    isOfferModalOpen,
    openOfferModal,
    closeOfferModal: () => setIsOfferModalOpen(false),
    proposedTotalAmount,
    setProposedTotalAmount,
    errorMessage,
    handleSubmitOffer,
    isSubmitting: createOfferMutation.isPending,
    clearError: () => setErrorMessage(null),
  };
};
