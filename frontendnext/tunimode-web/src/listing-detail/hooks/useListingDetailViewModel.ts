import { useMemo } from "react";
import { useListingDetail } from "@/src/hooks/listing-detail/useListingDetail";
import { useSellerProfile } from "@/src/hooks/listing-detail/useSellerProfile";
import { useSellerOtherListings } from "@/src/hooks/listing-detail/useSellerOtherListings";
import { useFavoritesState } from "@/src/hooks/listing-detail/useFavoritesState";
import { useVariantSelection } from "@/src/hooks/listing-detail/useVariantSelection";
import { useOrderFlow } from "@/src/hooks/listing-detail/useOrderFlow";
import { useOfferFlow } from "@/src/hooks/listing-detail/useOfferFlow";
import { useListingAdminActions } from "@/src/hooks/listing-detail/useListingAdminActions";
import { useListingImages } from "@/src/listing-detail/hooks/useListingImages";
import { useListingPermissions } from "@/src/listing-detail/hooks/useListingPermissions";
import { useCategoryTrail } from "@/src/listing-detail/hooks/useCategoryTrail";
import { useListingUIState } from "@/src/listing-detail/hooks/useListingUIState";
import {
  getRoleFlags,
  getUnitPrice,
  hasValidVariantSelection,
  isListingActive as getIsListingActive,
  isListingCommandable as getIsListingCommandable,
  isListingOwner,
} from "@/src/listing-detail/domain/listingPermissions";
import {
  getActiveListingCount,
  isListingUnavailableForUser,
  shouldShowSellerListings,
} from "@/src/listing-detail/domain/listingAvailability";
import { getSafeListingDisplayValues } from "@/src/listing-detail/domain/listingDisplay";
import type { User } from "@/src/models/User";

type UseListingDetailViewModelParams = {
  listingIdValue: number | null;
  user: User | null;
  onRequireAuth: () => void;
};

export const useListingDetailViewModel = ({
  listingIdValue,
  user,
  onRequireAuth,
}: UseListingDetailViewModelParams) => {
  const {
    listing,
    isLoading: listingLoading,
    error: listingError,
    refetch: refetchListing,
  } = useListingDetail(listingIdValue);

  const { seller } = useSellerProfile(listing?.userId ?? null);
  const { listings: sellerListings } = useSellerOtherListings(
    listing?.sellerId ?? null,
    listing?.id ?? null
  );
  const activeSellerListings = useMemo(
    () =>
      sellerListings.filter(
        (item) => item.status === "active" && !item.isDeleted
      ),
    [sellerListings]
  );

  const variantSelection = useVariantSelection(listing);
  const images = useListingImages(listing, variantSelection.selectedVariantId);
  const categoryTrail = useCategoryTrail(
    listing?.categoryId ?? null,
    listing?.categoryName ?? null
  );

  const uiState = useListingUIState({
    activeVariantImages: images.activeVariantImages,
    fallbackImageUrl: listing?.imageUrl ?? null,
    onSelectImage: images.setSelectedImage,
    selectedImage: images.selectedImage,
  });

  const basePermissions = useMemo(() => {
    // Needed before useOrderFlow to avoid a hook dependency loop with order quantity.
    const { isClient, isSeller } = getRoleFlags(user ?? undefined);
    const unitPrice = getUnitPrice(listing?.price ?? 0);
    const isOwner = isListingOwner(user ?? undefined, listing ?? undefined);
    const isListingActive = getIsListingActive(listing ?? undefined);
    const isListingCommandable = getIsListingCommandable(
      listing ?? undefined,
      unitPrice
    );
    const hasValidVariant = hasValidVariantSelection(
      listing ?? undefined,
      variantSelection.selectedVariantId
    );

    return {
      isClient,
      isSeller,
      isOwner,
      unitPrice,
      isListingActive,
      isListingCommandable,
      hasValidVariant,
    };
  }, [listing, user, variantSelection.selectedVariantId]);

  const orderFlow = useOrderFlow({
    listing,
    selectedVariantId: variantSelection.selectedVariantId,
    unitPrice: basePermissions.unitPrice,
    selectedSize: variantSelection.selectedSize,
    selectedColor: variantSelection.selectedColor,
    user,
    isClient: basePermissions.isClient,
    isListingCommandable: basePermissions.isListingCommandable,
    onRequireAuth,
  });

  const permissions = useListingPermissions({
    listing,
    user,
    selectedVariantId: variantSelection.selectedVariantId,
    orderQuantity: orderFlow.formState.orderQuantity,
  });

  const offerFlow = useOfferFlow({
    listing,
    unitPrice: permissions.unitPrice,
    selectedSize: variantSelection.selectedSize,
    selectedColor: variantSelection.selectedColor,
    isListingCommandable: permissions.isListingCommandable,
    user,
    isClient: permissions.isClient,
    onRequireAuth,
    formState: orderFlow.formState,
  });

  const favoritesState = useFavoritesState(user, listing, seller);

  const adminActions = useListingAdminActions({
    listing,
    isOwner: permissions.isOwner,
  });

  const actionError =
    favoritesState.errorMessage ??
    orderFlow.errorMessage ??
    adminActions.errorMessage;

  const safeDisplayValues = useMemo(() => {
    if (!listing) return null;
    return getSafeListingDisplayValues(listing);
  }, [listing]);

  const isListingUnavailable = isListingUnavailableForUser(
    listing,
    permissions.isOwner
  );
  const activeListingCount = getActiveListingCount(
    activeSellerListings.length,
    permissions.isListingActive,
    listing?.isDeleted ?? false
  );
  const showSellerListings = shouldShowSellerListings(
    activeListingCount,
    activeSellerListings.length
  );

  const handleToggleFavoriteListing = () => {
    if (!user) {
      onRequireAuth();
      return;
    }
    favoritesState.toggleFavoriteListing();
  };

  const handleToggleFavoriteSeller = () => {
    if (!user) {
      onRequireAuth();
      return;
    }
    favoritesState.toggleFavoriteSeller();
  };

  return {
    listing,
    listingLoading,
    listingError,
    refetchListing,
    seller,
    activeSellerListings,
    variantSelection,
    images,
    categoryTrail,
    uiState,
    permissions,
    favoritesState,
    orderFlow,
    offerFlow,
    adminActions,
    actionError,
    safeDisplayValues,
    isListingUnavailable,
    showSellerListings,
    handleToggleFavoriteListing,
    handleToggleFavoriteSeller,
  };
};
