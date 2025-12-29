import { useMemo } from "react";
import { CartItem } from "@/src/models/CartItem";

type DeliveryOption = {
  value: "retrait" | "livraison";
  label: string;
};

export const useCartItem = (item: CartItem) => {
  const totalPrice = item.price * item.quantity;
  const canOffer = item.product.acceptOffers === true;

  const deliveryOptions: DeliveryOption[] = useMemo(() => {
    const options: DeliveryOption[] = [];
    if (item.product.pickupOnSite) {
      options.push({ value: "retrait", label: "Retrait" });
    }
    if (item.product.deliveryAvailable) {
      options.push({ value: "livraison", label: "Livraison" });
    }
    return options;
  }, [item.product.deliveryAvailable, item.product.pickupOnSite]);

  const variantDetails = useMemo(() => {
    const details: string[] = [];
    if (item.variant?.color) {
      details.push(`Couleur : ${item.variant.color}`);
    }
    if (item.variant?.size) {
      details.push(`Taille : ${item.variant.size}`);
    }
    return details.join(" • ");
  }, [item.variant?.color, item.variant?.size]);

  return {
    totalPrice,
    canOffer,
    deliveryOptions,
    variantDetails,
    hasVariantDetails: variantDetails.length > 0,
  };
};
