import { VendorGroup } from "./orderGroups";

type ParticipantInfo = {
  label: string;
  userId?: number | null;
  fallbackName: string;
  missingLabel: string;
};

export const getParticipantInfo = (
  vendor: VendorGroup,
  isSellerView: boolean
): ParticipantInfo => {
  const referenceOrder = vendor.orders[0];
  if (isSellerView) {
    return {
      label: "Client :",
      userId: referenceOrder?.clientId,
      fallbackName: referenceOrder?.clientName ?? "Client",
      missingLabel: "Client introuvable",
    };
  }

  return {
    label: "Vendeur :",
    userId: referenceOrder?.sellerId,
    fallbackName: referenceOrder?.sellerName ?? vendor.name ?? "Vendeur",
    missingLabel: "Vendeur introuvable",
  };
};
