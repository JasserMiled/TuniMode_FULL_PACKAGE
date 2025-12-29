import { User } from "@/src/models/User";
import { sanitizeText } from "@/src/utils/sanitize";

export type SanitizedOption = {
  raw: string;
  label: string;
};

type CanAddToCartParams = {
  isSameSeller: boolean;
  isSubmitting: boolean;
  loading: boolean;
  hasOptions: boolean;
  variantId: number | null;
};

type CanAddToCartResult = {
  ok: boolean;
  reason?: "same-seller" | "loading" | "missing-variant";
};

export const isClientUser = (user: User | null): boolean =>
  user?.role?.toLowerCase() === "client";

export const isSameSeller = (user: User | null, sellerId: number): boolean => {
  if (!user) return false;
  return user.sellerId === sellerId || user.id === sellerId;
};

export const requiresSize = (sizes?: string[] | null): boolean =>
  Boolean(sizes?.length);

export const requiresColor = (colors?: string[] | null): boolean =>
  Boolean(colors?.length);

export const canAddToCart = ({
  isSameSeller: sameSeller,
  isSubmitting,
  loading,
  hasOptions,
  variantId,
}: CanAddToCartParams): CanAddToCartResult => {
  if (sameSeller) return { ok: false, reason: "same-seller" };
  if (isSubmitting || loading) return { ok: false, reason: "loading" };
  if (!hasOptions && variantId == null) {
    return { ok: false, reason: "missing-variant" };
  }
  return { ok: true };
};

export const sanitizeOptions = (
  options?: string[] | null
): SanitizedOption[] =>
  (options ?? []).map((option) => ({
    raw: option,
    label: sanitizeText(option),
  }));
