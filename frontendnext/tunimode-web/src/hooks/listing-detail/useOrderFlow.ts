import { useMemo, useState } from "react";
import type { FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Listing } from "@/src/models/Listing";
import { User } from "@/src/models/User";
import { useOrderModalState } from "@/src/orders/components/OrderModal/hooks/useOrderModalState";
import {
  requiresColor,
  requiresSize,
  validateDelivery,
} from "@/src/orders/components/OrderModal/domain/orderRules";
import { saveOrderDraft } from "@/src/orders/orderDraft";

export type OrderFormState = {
  orderQuantity: number;
  setOrderQuantity: (value: number) => void;
  deliveryMode: "retrait" | "livraison" | "";
  setDeliveryMode: (value: "retrait" | "livraison" | "") => void;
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
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const hasProfileContact = Boolean(user?.address || user?.phone);
  const defaultDeliveryMode: "retrait" | "livraison" =
    listing?.pickupOnSite
      ? "retrait"
      : listing?.deliveryAvailable
        ? "livraison"
        : "retrait";

  const formState = useOrderModalState({
    initialQuantity: 1,
    initialDeliveryMode: defaultDeliveryMode,
    initialDeliveryAddress: user?.address ?? "",
    initialDeliveryPhone: user?.phone ?? "",
    initialUseProfileContact: false,
    profileAddress: user?.address ?? "",
    profilePhone: user?.phone ?? "",
  });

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

    formState.reset();
    setErrorMessage(null);
    setIsOrderModalOpen(true);
  };

  const handleSubmitOrder = (event: FormEvent) => {
    event.preventDefault();
    if (!listing) return;

    const paymentInPerson = listing.sellerPaymentInPerson ?? true;
    const paymentOnline = listing.sellerPaymentOnline ?? false;

    if (!paymentInPerson && !paymentOnline) {
      setErrorMessage(
        "Aucun mode de paiement disponible pour ce vendeur."
      );
      return;
    }

    if (requiresSize(listing) && !selectedSize) {
      setErrorMessage("Merci de sélectionner une taille.");
      return;
    }

    if (requiresColor(listing) && !selectedColor) {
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

    const deliveryValidation = validateDelivery(
      formState.deliveryMode,
      formState.deliveryAddress,
      formState.deliveryPhone
    );
    if (!deliveryValidation.ok) {
      setErrorMessage(deliveryValidation.message ?? null);
      return;
    }

    const selectedColorName =
      listing.colors?.find((color) => color.id === Number(selectedColor))?.name ??
      null;

    saveOrderDraft({
      listingId: listing.id,
      variantId: selectedVariantId,
      quantity: formState.orderQuantity,
      deliveryMode: "",
      deliveryAvailable: listing.deliveryAvailable,
      pickupOnSite: listing.pickupOnSite,
      paymentMode: paymentInPerson ? "main_propre" : "en_ligne",
      paymentInPerson,
      paymentOnline,
      deliveryAddress:
        formState.deliveryMode === "livraison" ? formState.deliveryAddress : "",
      deliveryPhone:
        formState.deliveryMode === "livraison" ? formState.deliveryPhone : "",
      selectedSize,
      selectedColorId: selectedColor,
      selectedColorName,
      unitPrice,
      listingTitle: listing.title,
      listingImageUrl: listing.imageUrls?.[0] ?? listing.imageUrl ?? null,
      shippingPrice: listing.shippingPrice ?? null,
      freeShippingThreshold: listing.freeShippingThreshold ?? null,
      createdAt: new Date().toISOString(),
    });

    setErrorMessage(null);
    setIsOrderModalOpen(false);
    router.push("/order/summary");
  };

  const resolvedFormState: OrderFormState = useMemo(
    () => ({
      orderQuantity: formState.orderQuantity,
      setOrderQuantity: formState.setOrderQuantity,
      deliveryMode: formState.deliveryMode,
      setDeliveryMode: formState.setDeliveryMode,
      deliveryAddress: formState.deliveryAddress,
      setDeliveryAddress: formState.setDeliveryAddress,
      deliveryPhone: formState.deliveryPhone,
      setDeliveryPhone: formState.setDeliveryPhone,
      useProfileContact: formState.useProfileContact,
      toggleProfileContact: formState.toggleProfileContact,
      hasProfileContact,
    }),
    [
      formState,
      hasProfileContact,
    ]
  );

  return {
    isOrderModalOpen,
    openOrderModal,
    closeOrderModal: () => setIsOrderModalOpen(false),
    handleSubmitOrder,
    isSubmitting: false,
    errorMessage,
    clearError: () => setErrorMessage(null),
    formState: resolvedFormState,
  };
};
