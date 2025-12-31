import { User } from "@/src/models/User";
import { sanitizeText } from "@/src/utils/sanitize";
import type { Color } from "@/src/models/Color";

/* =========================
 * Types
 * ========================= */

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

/* =========================
 * Rôles & utilisateurs
 * ========================= */

/**
 * ✅ true UNIQUEMENT si utilisateur client
 */
export const isClientUser = (user: User | null): boolean =>
  user?.role?.toLowerCase() === "client";

/**
 * Vendeur ne peut pas acheter son propre produit
 */
export const isSameSeller = (user: User | null, sellerId: number): boolean => {
  if (!user) return false;
  return user.sellerId === sellerId || user.id === sellerId;
};

/**
 * 🔑 VISIBILITÉ DU BOUTON "Ajouter au panier"
 *
 * - guest (null)  → visible
 * - client        → visible
 * - vendeur       → invisible
 */
export const canSeeAddToCart = (user: User | null): boolean => {
  if (!user) return true;       // guest
  return isClientUser(user);   // client uniquement
};

/* =========================
 * Options produit
 * ========================= */

export const requiresSize = (sizes?: string[] | null): boolean =>
  Boolean(sizes?.length);

export const requiresColor = (colors?: Color[] | null): boolean =>
  Boolean(colors?.length);

/* =========================
 * Règles métier (PAS d'auth)
 * ========================= */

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

/* =========================
 * Helpers UI
 * ========================= */

export const sanitizeOptions = (
  options?: string[] | null
): SanitizedOption[] =>
  (options ?? []).map((option) => ({
    raw: option,
    label: sanitizeText(option),
  }));
