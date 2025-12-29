import { useMemo, useState } from "react";
import type { FormEvent } from "react";
import { useRouter } from "next/navigation";
import { useMutation } from "@tanstack/react-query";
import { Listing } from "@/src/models/Listing";
import { offersClient } from "@/src/services/offersClient";
import { OrderFormState } from "@/src/hooks/listing-detail/useOrderFlow";
import { User } from "@/src/models/User";

type UseOfferFlowParams = {
  listing: Listing | undefined;
  unitPrice: number;
  minimumOfferAmount: number;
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
  minimumOfferAmount,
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
    setProposedTotalAmount(Number((unitPrice * initialQuantity).toFixed(2)));
    setIsOfferModalOpen(true);
  };

  const createOfferMutation = useMutation({
    mutationFn: async (normalizedProposed: number) => {
      if (!listing) {
        throw new Error("Annonce introuvable.");
      }
      return offersClient.createOffer({
        productId: listing.id,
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

    if (listing.sizes?.length && !selectedSize) {
      setErrorMessage("Merci de sélectionner une taille.");
      return;
    }

    if (listing.colors?.length && !selectedColor) {
      setErrorMessage("Merci de sélectionner une couleur.");
      return;
    }

    if (!isListingCommandable || formState.orderQuantity <= 0) {
      setErrorMessage("Cette annonce n'est pas disponible pour une offre.");
      return;
    }

    if (
      formState.deliveryMode === "livraison" &&
      (!formState.deliveryAddress.trim() || !formState.deliveryPhone.trim())
    ) {
      setErrorMessage(
        "Merci de renseigner l'adresse et le téléphone pour la livraison."
      );
      return;
    }

    const normalizedProposed = Number(proposedTotalAmount);
    if (!Number.isFinite(normalizedProposed) || normalizedProposed <= 0) {
      setErrorMessage("Merci de saisir un prix proposé valide.");
      return;
    }

    if (normalizedProposed < minimumOfferAmount) {
      setErrorMessage(
        "Le prix proposé ne peut pas être inférieur à 70% du prix total de la commande."
      );
      return;
    }

    setErrorMessage(null);
    createOfferMutation.mutate(normalizedProposed);
  };

  const defaultTotalAmount = useMemo(
    () => Number((unitPrice * formState.orderQuantity).toFixed(2)),
    [unitPrice, formState.orderQuantity]
  );

  return {
    isOfferModalOpen,
    openOfferModal,
    closeOfferModal: () => setIsOfferModalOpen(false),
    proposedTotalAmount,
    setProposedTotalAmount,
    defaultTotalAmount,
    errorMessage,
    handleSubmitOffer,
    isSubmitting: createOfferMutation.isPending,
    clearError: () => setErrorMessage(null),
  };
};
