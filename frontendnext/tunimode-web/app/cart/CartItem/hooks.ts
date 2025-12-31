import { useMemo } from "react";
import { CartItem } from "@/src/models/CartItem";
import type { Color } from "@/src/models/Color";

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

  const variantColor = useMemo<Color | null>(
    () => (item.variant?.color ?? null) as Color | null,
    [item.variant?.color]
  );
  const variantSize = useMemo(
    () => item.variant?.size ?? null,
    [item.variant?.size]
  );

  return {
    totalPrice,
    canOffer,
    deliveryOptions,
    variantColor,
    variantSize,
    hasVariantDetails: Boolean(variantColor || variantSize),
  };
};
