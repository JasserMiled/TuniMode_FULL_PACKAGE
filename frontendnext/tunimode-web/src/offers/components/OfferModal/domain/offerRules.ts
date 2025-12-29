import { Listing } from "@/src/models/Listing";
import { sanitizeText } from "@/src/utils/sanitize";

export type SanitizedOption = {
  raw: string;
  label: string;
};

export const sanitizeOptions = (options: string[] = []): SanitizedOption[] =>
  options.map((option) => ({
    raw: option,
    label: sanitizeText(option),
  }));

export const computeUnitPrice = (listing: Listing): number =>
  Number(listing.price) || 0;

export const computeDefaultTotal = (unitPrice: number, quantity: number): number =>
  Number((unitPrice * quantity).toFixed(2));

export const computeMinimumTotal = (defaultTotal: number): number =>
  Number((defaultTotal * 0.7).toFixed(2));

export const isPriceValid = (
  proposed: number,
  minimum: number,
  _defaultTotal: number
): boolean => Number.isFinite(proposed) && proposed > 0 && proposed >= minimum;

export const requiresSize = (listing: Listing): boolean =>
  Boolean(listing.sizes?.length);

export const requiresColor = (listing: Listing): boolean =>
  Boolean(listing.colors?.length);

export const getAvailableDeliveryModes = (
  listing: Listing
): Array<"retrait" | "livraison"> => {
  const modes: Array<"retrait" | "livraison"> = [];
  if (listing.pickupOnSite) {
    modes.push("retrait");
  }
  if (listing.deliveryAvailable) {
    modes.push("livraison");
  }
  return modes;
};

export const validateDelivery = (
  mode: "retrait" | "livraison",
  address: string,
  phone: string
): { ok: boolean; message?: string } => {
  if (mode === "livraison" && (!address.trim() || !phone.trim())) {
    return {
      ok: false,
      message: "Merci de renseigner l'adresse et le téléphone pour la livraison.",
    };
  }

  return { ok: true };
};
