import { Listing } from "@/src/models/Listing";
import { sanitizeText } from "@/src/utils/sanitize";

export type SanitizedOption = {
  raw: string;
  label: string;
};

type OptionInput = string | { name: string };

const normalizeOptionValue = (option: OptionInput) =>
  typeof option === "string" ? option : option.name;

export const sanitizeOptions = (options: OptionInput[] = []): SanitizedOption[] =>
  options.map((option) => {
    const value = normalizeOptionValue(option);
    return {
      raw: value,
      label: sanitizeText(value),
    };
  });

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
  mode: "retrait" | "livraison" | "",
  address: string,
  phone: string
): { ok: boolean; message?: string } => {
  if (!mode) {
    return {
      ok: false,
      message: "Merci de sélectionner un mode de livraison ou de retrait.",
    };
  }

  if (mode === "livraison" && (!address.trim() || !phone.trim())) {
    return {
      ok: false,
      message: "Merci de renseigner l'adresse et le téléphone pour la livraison.",
    };
  }

  return { ok: true };
};
