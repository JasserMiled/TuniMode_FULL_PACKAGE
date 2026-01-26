"use client";

import { useParams, useRouter } from "next/navigation";
import ListingDetailView from "@/src/listing-detail/components/ListingDetailView";
import ListingUnavailableState from "@/src/listing-detail/components/ListingUnavailableState";
import { useAuth } from "@/src/context/AuthContext";
import { useListingDetailViewModel } from "@/src/listing-detail/hooks/useListingDetailViewModel";

export default function ListingDetailPage() {
  const params = useParams<{ id: string }>();
  const { user } = useAuth();
  const router = useRouter();

  const listingId = Number(params?.id);
  const listingIdValue = Number.isFinite(listingId) ? listingId : null;

  const viewModel = useListingDetailViewModel({
    listingIdValue,
    user,
    onRequireAuth: () => router.push("/auth/login"),
  });

  const fetchError =
    viewModel.listingError instanceof Error
      ? viewModel.listingError.message
      : null;

  if (listingIdValue === null) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-8 text-red-600">
        Identifiant d'annonce invalide.
      </div>
    );
  }

  if (fetchError) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-8 text-red-600">
        {fetchError}
      </div>
    );
  }

  if (
    !viewModel.listing ||
    viewModel.listingLoading ||
    !viewModel.safeDisplayValues
  ) {
    return <div className="max-w-6xl mx-auto px-4 py-8">Chargement...</div>;
  }

  if (viewModel.isListingUnavailable) {
    return (
      <ListingUnavailableState
        onGoFavorites={() => router.push("/favorites")}
        onExplore={() => router.push("/")}
      />
    );
  }

  return (
    <ListingDetailView
      categoryTrail={viewModel.categoryTrail}
      galleryImages={viewModel.images.activeVariantImages}
      listing={viewModel.listing}
      user={user}
      seller={viewModel.seller}
      safeDisplayValues={viewModel.safeDisplayValues}
      uiState={viewModel.uiState}
      permissions={viewModel.permissions}
      favoritesState={viewModel.favoritesState}
      variantSelection={viewModel.variantSelection}
      orderFlow={viewModel.orderFlow}
      offerFlow={viewModel.offerFlow}
      adminActions={viewModel.adminActions}
      showSellerListings={viewModel.showSellerListings}
      activeSellerListings={viewModel.activeSellerListings}
      onToggleFavoriteListing={viewModel.handleToggleFavoriteListing}
      onToggleFavoriteSeller={viewModel.handleToggleFavoriteSeller}
      actionError={viewModel.actionError}
      onRefetchListing={() => {
        void viewModel.refetchListing();
      }}
    />
  );
}
