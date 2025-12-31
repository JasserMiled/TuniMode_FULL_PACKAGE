import { useMemo } from "react";
import { User } from "@/src/models/User";
import type { Color } from "@/src/models/Color";
import {
  canAddToCart,
  isClientUser,
  isSameSeller,
  requiresColor,
  requiresSize,
  canSeeAddToCart,
} from "../domain/cartRules";

type UseAddToCartPermissionsParams = {
  currentUser: User | null;
  sellerId: number;
  variantId: number | null;
  sizes?: string[] | null;
  colors?: Color[] | null;
  loading: boolean;
  isSubmitting: boolean;
};

export const useAddToCartPermissions = ({
  currentUser,
  sellerId,
  variantId,
  sizes,
  colors,
  loading,
  isSubmitting,
}: UseAddToCartPermissionsParams) => {
  return useMemo(() => {
    const canRender = canSeeAddToCart(currentUser);
    const isClient = isClientUser(currentUser);
    const sameSeller = isSameSeller(currentUser, sellerId);

    const sizeRequired = requiresSize(sizes);
    const colorRequired = requiresColor(colors);
    const hasOptions = sizeRequired || colorRequired;

    const { ok, reason } = canAddToCart({
      isSameSeller: sameSeller,
      isSubmitting,
      loading,
      hasOptions,
      variantId,
    });

    return {
      canRender,
      isClient,
      isSameSeller: sameSeller,
      hasOptions,
      requiresSize: sizeRequired,
      requiresColor: colorRequired,
      isDisabled: !ok,
      disabledReason: reason,
    };
  }, [
    currentUser,
    sellerId,
    variantId,
    sizes,
    colors,
    loading,
    isSubmitting,
  ]);
};
