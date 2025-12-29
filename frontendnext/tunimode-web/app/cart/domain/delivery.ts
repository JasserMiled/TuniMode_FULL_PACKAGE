export type DeliveryMode = "retrait" | "livraison" | "";

type DeliveryInput = {
  mode: DeliveryMode;
  address?: string;
  phone?: string;
};

export const getDeliveryError = ({
  mode,
  address,
  phone,
}: DeliveryInput): string | null => {
  if (!mode) {
    return "Veuillez sélectionner un mode de livraison.";
  }

  if (mode === "livraison") {
    const trimmedAddress = (address ?? "").trim();
    const trimmedPhone = (phone ?? "").trim();
    if (!trimmedAddress || !trimmedPhone) {
      return "Adresse et téléphone requis pour la livraison.";
    }
  }

  return null;
};
