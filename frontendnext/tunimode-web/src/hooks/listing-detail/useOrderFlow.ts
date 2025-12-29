import { useMemo, useState } from "react";
import type { FormEvent } from "react";
import { useRouter } from "next/navigation";
import { useMutation } from "@tanstack/react-query";
import { Listing } from "@/src/models/Listing";
import { User } from "@/src/models/User";
import { ordersClient } from "@/src/services/ordersClient";

export type OrderFormState = {
  orderQuantity: number;
  setOrderQuantity: (value: number) => void;
  deliveryMode: "retrait" | "livraison";
  setDeliveryMode: (value: "retrait" | "livraison") => void;
  deliveryAddress: string;
  setDeliveryAddress: (value: string) => void;
  deliveryPhone: string;
  setDeliveryPhone: (value: string) => void;
  useProfileContact: boolean;
  toggleProfileContact: (checked: boolean) => void;
  hasProfileContact: boolean;
};

type UseOrderFlowParams = {
  listing: Listing | undefined;
  selectedVariantId: number | null;
  unitPrice: number;
  selectedSize: string | null;
  selectedColor: string | null;
  user: User | null;
  isClient: boolean;
  isListingCommandable: boolean;
  onRequireAuth: () => void;
};

export const useOrderFlow = ({
  listing,
  selectedVariantId,
  unitPrice,
  selectedSize,
  selectedColor,
  user,
  isClient,
  isListingCommandable,
  onRequireAuth,
}: UseOrderFlowParams) => {
  const router = useRouter();
  const [isOrderModalOpen, setIsOrderModalOpen] = useState(false);
  const [orderQuantity, setOrderQuantity] = useState(1);
  const [deliveryMode, setDeliveryMode] = useState<"retrait" | "livraison">(
    "retrait"
  );
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [deliveryPhone, setDeliveryPhone] = useState("");
  const [useProfileContact, setUseProfileContact] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const hasProfileContact = Boolean(user?.address || user?.phone);
  const defaultDeliveryMode: "retrait" | "livraison" =
    listing?.pickupOnSite
      ? "retrait"
      : listing?.deliveryAvailable
        ? "livraison"
        : "retrait";

  const resetForm = () => {
    setOrderQuantity(1);
    setDeliveryMode(defaultDeliveryMode);
    setUseProfileContact(false);
    setDeliveryAddress(user?.address ?? "");
    setDeliveryPhone(user?.phone ?? "");
    setErrorMessage(null);
  };

  const toggleProfileContact = (checked: boolean) => {
    setUseProfileContact(checked);
    if (checked) {
      setDeliveryAddress(user?.address ?? "");
      setDeliveryPhone(user?.phone ?? "");
    }
  };

  const openOrderModal = () => {
    if (!user) {
      onRequireAuth();
      return;
    }

    if (!isClient) {
      setErrorMessage("Seuls les clients peuvent passer une commande.");
      return;
    }

    if (!isListingCommandable) {
      setErrorMessage("Cette annonce n'est pas disponible pour commande.");
      return;
    }

    resetForm();
    setIsOrderModalOpen(true);
  };

  const createOrderMutation = useMutation({
    mutationFn: async () => {
      if (selectedVariantId == null) {
        throw new Error("Cette variante n'est pas disponible pour commande.");
      }

      return ordersClient.createOrder({
        variantId: selectedVariantId,
        quantity: orderQuantity,
        receptionMode: deliveryMode,
        shippingAddress:
          deliveryMode === "livraison" ? deliveryAddress : undefined,
        phone: deliveryMode === "livraison" ? deliveryPhone : undefined,
      });
    },
    onSuccess: () => {
      setIsOrderModalOpen(false);
      router.push("/orders");
    },
    onError: (error) => {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Impossible de passer la commande."
      );
    },
  });

  const handleSubmitOrder = (event: FormEvent) => {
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

    if (selectedVariantId == null) {
      setErrorMessage("Cette variante n'est pas disponible pour commande.");
      return;
    }

    if (!isListingCommandable || unitPrice <= 0) {
      setErrorMessage("Cette annonce n'est pas disponible pour commande.");
      return;
    }

    if (
      deliveryMode === "livraison" &&
      (!deliveryAddress.trim() || !deliveryPhone.trim())
    ) {
      setErrorMessage(
        "Merci de renseigner l'adresse et le téléphone pour la livraison."
      );
      return;
    }

    setErrorMessage(null);
    createOrderMutation.mutate();
  };

  const formState: OrderFormState = useMemo(
    () => ({
      orderQuantity,
      setOrderQuantity,
      deliveryMode,
      setDeliveryMode,
      deliveryAddress,
      setDeliveryAddress,
      deliveryPhone,
      setDeliveryPhone,
      useProfileContact,
      toggleProfileContact,
      hasProfileContact,
    }),
    [
      orderQuantity,
      deliveryMode,
      deliveryAddress,
      deliveryPhone,
      useProfileContact,
      hasProfileContact,
    ]
  );

  return {
    isOrderModalOpen,
    openOrderModal,
    closeOrderModal: () => setIsOrderModalOpen(false),
    handleSubmitOrder,
    isSubmitting: createOrderMutation.isPending,
    errorMessage,
    clearError: () => setErrorMessage(null),
    formState,
  };
};
