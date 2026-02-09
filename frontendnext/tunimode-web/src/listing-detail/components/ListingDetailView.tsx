import type { Listing } from "@/src/models/Listing";
import type { User } from "@/src/models/User";
import AppHeader from "@/src/components/AppHeader";
import OrderModal from "@/src/orders/components/OrderModal/OrderModal";
import OfferModal from "@/src/offers/components/OfferModal/OfferModal";
import NewListingModal from "@/src/components/listings/new/NewListingModal";
import ImageLightbox from "@/src/components/listing-detail/ImageLightbox";
import ListingBreadcrumbs from "@/src/listing-detail/components/ListingBreadcrumbs";
import ListingGallerySection from "@/src/listing-detail/components/ListingGallerySection";
import ListingInfoSection from "@/src/listing-detail/components/ListingInfoSection";
import ListingActionsSection from "@/src/listing-detail/components/ListingActionsSection";
import SellerSection from "@/src/listing-detail/components/SellerSection";
import SellerListingsSection from "@/src/listing-detail/components/SellerListingsSection";
import PermanentDeleteModal from "@/src/listing-detail/components/PermanentDeleteModal";
import type { CategoryCrumb } from "@/src/listing-detail/domain/categoryTrail";
import type { SafeListingDisplayValues } from "@/src/listing-detail/domain/listingDisplay";
import type { useFavoritesState } from "@/src/hooks/listing-detail/useFavoritesState";
import type { useVariantSelection } from "@/src/hooks/listing-detail/useVariantSelection";
import type { useOrderFlow } from "@/src/hooks/listing-detail/useOrderFlow";
import type { useOfferFlow } from "@/src/hooks/listing-detail/useOfferFlow";
import type { useListingAdminActions } from "@/src/hooks/listing-detail/useListingAdminActions";
import type { useListingPermissions } from "@/src/listing-detail/hooks/useListingPermissions";
import type { useListingUIState } from "@/src/listing-detail/hooks/useListingUIState";

type ListingDetailUIState = ReturnType<typeof useListingUIState>;
type ListingDetailPermissions = ReturnType<typeof useListingPermissions>;
type ListingDetailFavoritesState = ReturnType<typeof useFavoritesState>;
type ListingDetailVariantSelection = ReturnType<typeof useVariantSelection>;
type ListingDetailOrderFlow = ReturnType<typeof useOrderFlow>;
type ListingDetailOfferFlow = ReturnType<typeof useOfferFlow>;
type ListingDetailAdminActions = ReturnType<typeof useListingAdminActions>;

type ListingDetailViewProps = {
  categoryTrail: CategoryCrumb[];
  galleryImages: string[];
  listing: Listing;
  user: User | null;
  seller: User | undefined;
  safeDisplayValues: SafeListingDisplayValues;
  uiState: ListingDetailUIState;
  permissions: ListingDetailPermissions;
  favoritesState: ListingDetailFavoritesState;
  variantSelection: ListingDetailVariantSelection;
  orderFlow: ListingDetailOrderFlow;
  offerFlow: ListingDetailOfferFlow;
  adminActions: ListingDetailAdminActions;
  showSellerListings: boolean;
  activeSellerListings: Listing[];
  onToggleFavoriteListing: () => void;
  onToggleFavoriteSeller: () => void;
  actionError: string | null;
  onRefetchListing: () => void;
};

export default function ListingDetailView({
  categoryTrail,
  galleryImages,
  listing,
  user,
  seller,
  safeDisplayValues,
  uiState,
  permissions,
  favoritesState,
  variantSelection,
  orderFlow,
  offerFlow,
  adminActions,
  showSellerListings,
  activeSellerListings,
  onToggleFavoriteListing,
  onToggleFavoriteSeller,
  actionError,
  onRefetchListing,
}: ListingDetailViewProps) {
  const handleOfferModalClose = () => {
    offerFlow.closeOfferModal();
    offerFlow.clearError();
  };

  const handleEditSuccess = () => {
    onRefetchListing();
    adminActions.closeEditModal();
  };

  return (
    <main className="bg-background text-foreground min-h-screen">
      <AppHeader />

      <div className="max-w-6xl mx-auto px-4 pt-4 pb-20 scale-[1] origin-top transition-transform">
        <ListingBreadcrumbs trail={categoryTrail} />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <ListingGallerySection
            images={galleryImages}
            selectedImage={uiState.selectedImage}
            onSelectImage={uiState.onSelectImage}
            onOpenLightbox={uiState.openLightbox}
            title={safeDisplayValues.safeTitle || "Annonce"}
          />

          <div className="bg-transparent p-6 rounded-2xl transition border border-transparent relative space-y-4 max-w-[420px] w-full">
            <ListingInfoSection
              safeTitle={safeDisplayValues.safeTitle}
              price={listing.price}
              safeReference={safeDisplayValues.safeReference}
              safeCondition={safeDisplayValues.safeCondition}
              safeSizes={safeDisplayValues.safeSizes}
              safeColors={safeDisplayValues.safeColors}
              safeGender={safeDisplayValues.safeGender}
              safeCity={safeDisplayValues.safeCity}
              safeDescription={safeDisplayValues.safeDescription}
              hasDescription={Boolean(listing.description)}
              showFullDescription={uiState.showFullDescription}
              shippingEnabled={listing.deliveryAvailable}
              shippingPrice={listing.shippingPrice ?? null}
              freeShippingThreshold={listing.freeShippingThreshold ?? null}
              onToggleDescription={uiState.toggleDescription}
              onToggleFavoriteListing={onToggleFavoriteListing}
              isFavoriteListing={favoritesState.isFavoriteListing}
            />

            <ListingActionsSection
              listing={listing}
              currentUser={user}
              isOwner={permissions.isOwner}
              isSeller={permissions.isSeller}
              isListingCommandable={permissions.isListingCommandable}
              orderButtonDisabled={permissions.orderButtonDisabled}
              canShowOfferButton={permissions.canShowOfferButton}
              isDeleting={adminActions.isDeleting}
              isPermanentDeleting={adminActions.isPermanentDeleting}
              isRepublishing={adminActions.isRepublishing}
              onEdit={adminActions.openEditModal}
              onDelete={adminActions.handleDeleteListing}
              onPermanentDelete={adminActions.openPermanentDeleteModal}
              onRepublish={adminActions.handleRepublishListing}
              onOrder={orderFlow.openOrderModal}
              onOffer={offerFlow.openOfferModal}
              actionError={actionError}
              selectedVariantId={variantSelection.selectedVariantId}
              selectedSize={variantSelection.selectedSize}
              selectedColor={variantSelection.selectedColor}
              availableColors={variantSelection.availableColors}
              onSelectSize={variantSelection.setSelectedSize}
              onSelectColor={variantSelection.setSelectedColor}
            />

            <SellerSection
              seller={seller}
              listingSellerId={listing.sellerId}
              isFavoriteSeller={favoritesState.isFavoriteSeller}
              onToggleFavorite={onToggleFavoriteSeller}
            />
          </div>
        </div>

        {showSellerListings ? (
          <SellerListingsSection listings={activeSellerListings} />
        ) : null}
      </div>

      {/* Modals */}
      <OrderModal
        isOpen={orderFlow.isOrderModalOpen}
        listing={listing}
        orderQuantity={orderFlow.formState.orderQuantity}
        onClose={orderFlow.closeOrderModal}
        onSubmit={orderFlow.handleSubmitOrder}
        selectedSize={variantSelection.selectedSize}
        setOrderQuantity={orderFlow.formState.setOrderQuantity}
        setSelectedSize={variantSelection.setSelectedSize}
        selectedColor={variantSelection.selectedColor}
        setSelectedColor={variantSelection.setSelectedColor}
        deliveryMode={orderFlow.formState.deliveryMode}
        setDeliveryMode={orderFlow.formState.setDeliveryMode}
        deliveryAddress={orderFlow.formState.deliveryAddress}
        setDeliveryAddress={orderFlow.formState.setDeliveryAddress}
        deliveryPhone={orderFlow.formState.deliveryPhone}
        setDeliveryPhone={orderFlow.formState.setDeliveryPhone}
        hasProfileContact={orderFlow.formState.hasProfileContact}
        useProfileContact={orderFlow.formState.useProfileContact}
        toggleProfileContact={orderFlow.formState.toggleProfileContact}
        isSubmitting={orderFlow.isSubmitting}
      />

      <OfferModal
        isOpen={offerFlow.isOfferModalOpen}
        listing={listing}
        quantity={orderFlow.formState.orderQuantity}
        onClose={handleOfferModalClose}
        onSubmit={offerFlow.handleSubmitOffer}
        proposedTotal={offerFlow.proposedTotalAmount}
        setProposedTotal={offerFlow.setProposedTotalAmount}
        onQuantityChange={orderFlow.formState.setOrderQuantity}
        errorMessage={offerFlow.errorMessage}
        isSubmitting={offerFlow.isSubmitting}
        selectedSize={variantSelection.selectedSize}
        setSelectedSize={variantSelection.setSelectedSize}
        selectedColor={variantSelection.selectedColor}
        setSelectedColor={variantSelection.setSelectedColor}
      />

      <ImageLightbox
        isOpen={uiState.isLightboxOpen}
        image={uiState.popupImage}
        alt={`Aperçu de ${safeDisplayValues.safeTitle || "l'annonce"}`}
        onClose={uiState.closeLightbox}
      />

      <NewListingModal
        open={adminActions.isEditModalOpen}
        listing={listing}
        onClose={adminActions.closeEditModal}
        onSuccess={handleEditSuccess}
      />

      <PermanentDeleteModal
        open={adminActions.isPermanentDeleteModalOpen}
        listingTitle={safeDisplayValues.safeTitle}
        onClose={adminActions.closePermanentDeleteModal}
        onConfirm={adminActions.handlePermanentDeleteListing}
        isDeleting={adminActions.isPermanentDeleting}
      />
    </main>
  );
}
