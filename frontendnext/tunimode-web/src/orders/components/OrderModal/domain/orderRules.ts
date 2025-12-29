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

export const normalizeQuantity = (value: number): number =>
  Math.max(1, Number(value) || 1);
