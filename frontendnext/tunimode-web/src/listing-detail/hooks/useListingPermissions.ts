import { useMemo } from "react";
import type { Listing } from "@/src/models/Listing";
import type { User } from "@/src/models/User";
import {
  getRoleFlags,
  getUnitPrice,
  hasValidVariantSelection,
  isListingCommandable,
  isListingOwner,
  isListingActive,
} from "@/src/listing-detail/domain/listingPermissions";

type UseListingPermissionsParams = {
  listing: Listing | null | undefined;
  user: User | null | undefined;
  selectedVariantId: number | null;
  orderQuantity: number;
};

export const useListingPermissions = ({
  listing,
  user,
  selectedVariantId,
  orderQuantity,
}: UseListingPermissionsParams) => {
  return useMemo(() => {
    const { isClient, isSeller } = getRoleFlags(user ?? undefined);
    const isOwner = isListingOwner(user ?? undefined, listing ?? undefined);
    const unitPrice = getUnitPrice(listing?.price ?? 0);
    const listingActive = isListingActive(listing ?? undefined);
    const listingCommandable = isListingCommandable(listing ?? undefined, unitPrice);
    const hasValidVariant = hasValidVariantSelection(
      listing ?? undefined,
      selectedVariantId
    );
    const hasValidQuantity = orderQuantity > 0;
    const canAcceptOffers = listing?.acceptOffers ?? true;
    const canShowOfferButton =
      listingCommandable && hasValidQuantity && canAcceptOffers && hasValidVariant;
    const orderButtonDisabled =
      Boolean(user && !isClient) || !listingCommandable || !hasValidVariant;

    return {
      isClient,
      isSeller,
      isOwner,
      unitPrice,
      isListingActive: listingActive,
      isListingCommandable: listingCommandable,
      hasValidVariant,
      hasValidQuantity,
      canAcceptOffers,
      canShowOfferButton,
      orderButtonDisabled,
    };
  }, [listing, orderQuantity, selectedVariantId, user]);
};
