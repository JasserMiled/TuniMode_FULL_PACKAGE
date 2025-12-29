import { useMemo, useState } from "react";
import type { FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Listing } from "@/src/models/Listing";
import { User } from "@/src/models/User";
import { useOrderModalState } from "@/src/orders/components/OrderModal/hooks/useOrderModalState";
import { useOrderSubmission } from "@/src/orders/components/OrderModal/hooks/useOrderSubmission";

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

  const { submit, isSubmitting } = useOrderSubmission({
    listing,
    selectedVariantId,
    orderQuantity: formState.orderQuantity,
    selectedSize,
    selectedColor,
    deliveryMode: formState.deliveryMode,
    deliveryAddress: formState.deliveryAddress,
    deliveryPhone: formState.deliveryPhone,
    unitPrice,
    isListingCommandable,
    onSuccess: () => {
      setIsOrderModalOpen(false);
      router.push("/orders");
    },
    onError: setErrorMessage,
  });

  const handleSubmitOrder = (event: FormEvent) => {
    event.preventDefault();
    submit();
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
    isSubmitting,
    errorMessage,
    clearError: () => setErrorMessage(null),
    formState: resolvedFormState,
  };
};
