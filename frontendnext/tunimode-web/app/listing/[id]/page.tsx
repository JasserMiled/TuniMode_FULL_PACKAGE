"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { FaHeart } from "react-icons/fa";
import AppHeader from "@/src/components/AppHeader";
import OrderModal from "@/src/orders/components/OrderModal/OrderModal";
import OfferModal from "@/src/offers/components/OfferModal/OfferModal";
import NewListingModal from "@/src/components/listings/new/NewListingModal";
import ListingMediaGallery from "@/src/components/listing-detail/ListingMediaGallery";
import ListingInfoPanel from "@/src/components/listing-detail/ListingInfoPanel";
import ListingActionsPanel from "@/src/components/listing-detail/ListingActionsPanel";
import SellerCardBox from "@/src/components/listing-detail/SellerCardBox";
import SellerOtherListingsSection from "@/src/components/listing-detail/SellerOtherListingsSection";
import ImageLightbox from "@/src/components/listing-detail/ImageLightbox";
import { useAuth } from "@/src/context/AuthContext";
import { sanitizeList, sanitizeText } from "@/src/utils/sanitize";
import { useListingDetail } from "@/src/hooks/listing-detail/useListingDetail";
import { useSellerProfile } from "@/src/hooks/listing-detail/useSellerProfile";
import { useSellerOtherListings } from "@/src/hooks/listing-detail/useSellerOtherListings";
import { useFavoritesState } from "@/src/hooks/listing-detail/useFavoritesState";
import { useVariantSelection } from "@/src/hooks/listing-detail/useVariantSelection";
import { useOrderFlow } from "@/src/hooks/listing-detail/useOrderFlow";
import { useOfferFlow } from "@/src/hooks/listing-detail/useOfferFlow";
import { useListingAdminActions } from "@/src/hooks/listing-detail/useListingAdminActions";
import type { Category } from "@/src/models/Category";
import { listingsClient } from "@/src/services/listingsClient";

const matchesCategoryId = (value: number | string, targetId: number) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed === targetId;
};

type CategoryCrumb = {
  id: number | null;
  name: string;
};

const findCategoryPath = (
  tree: Category[],
  targetId: number,
  trail: CategoryCrumb[] = []
): CategoryCrumb[] | null => {
  for (const category of tree) {
    const nextTrail = [...trail, { id: category.id, name: category.name }];
    if (matchesCategoryId(category.id, targetId)) return nextTrail;
    const childPath = findCategoryPath(category.children ?? [], targetId, nextTrail);
    if (childPath) return childPath;
  }
  return null;
};

export default function ListingDetailPage() {
  const params = useParams<{ id: string }>();
  const { user } = useAuth();
  const router = useRouter();

  const listingId = Number(params?.id);
  const listingIdValue = Number.isFinite(listingId) ? listingId : null;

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

  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const [popupImage, setPopupImage] = useState<string | null>(null);
  const [showFullDescription, setShowFullDescription] = useState(false);
  const [categoryTrail, setCategoryTrail] = useState<CategoryCrumb[]>([]);

  const variantSelection = useVariantSelection(listing);

  const baseImages = useMemo(() => {
    if (!listing) return [];
    if (listing.imageUrls?.length) return listing.imageUrls;
    return listing.imageUrl ? [listing.imageUrl] : [];
  }, [listing]);

  const activeVariantImages = useMemo(() => {
    if (!listing) return [];
    const variant = listing.variants?.find(
      (entry) => entry.id === variantSelection.selectedVariantId
    );
    // Fall back to listing images when the variant has no images.
    return variant?.images?.length ? variant.images : baseImages;
  }, [baseImages, listing, variantSelection.selectedVariantId]);

  const unitPrice = useMemo(() => {
    const price = Number(listing?.price ?? 0);
    return Number.isFinite(price) ? price : 0;
  }, [listing?.price]);

  const isClient = user?.role === "client";
  const isSeller = user?.role === "seller";
  const isOwner = Boolean(
    user &&
      ((listing?.sellerId && listing.sellerId === user.sellerId) ||
        (listing?.userId && listing.userId === user.id))
  );
  const isListingActive = listing?.status ? listing.status === "active" : true;
  const isListingCommandable = Boolean(
    listing && isListingActive && !listing.isDeleted && unitPrice > 0
  );
  const hasVariantOptions = Boolean(listing?.variants?.length);
  const hasValidVariant =
    !hasVariantOptions || Boolean(variantSelection.selectedVariantId);

  const orderFlow = useOrderFlow({
    listing,
    selectedVariantId: variantSelection.selectedVariantId,
    unitPrice,
    selectedSize: variantSelection.selectedSize,
    selectedColor: variantSelection.selectedColor,
    user,
    isClient,
    isListingCommandable,
    onRequireAuth: () => router.push("/auth/login"),
  });

  const hasValidQuantity = orderFlow.formState.orderQuantity > 0;
  const canAcceptOffers = listing?.acceptOffers ?? true;
  const canShowOfferButton =
    isListingCommandable && hasValidQuantity && canAcceptOffers && hasValidVariant;
  const orderButtonDisabled =
    Boolean(user && !isClient) || !isListingCommandable || !hasValidVariant;

  const offerFlow = useOfferFlow({
    listing,
    unitPrice,
    selectedSize: variantSelection.selectedSize,
    selectedColor: variantSelection.selectedColor,
    isListingCommandable,
    user,
    isClient,
    onRequireAuth: () => router.push("/auth/login"),
    formState: orderFlow.formState,
  });

  const favoritesState = useFavoritesState(user, listing, seller);

  const adminActions = useListingAdminActions({ listing, isOwner });

  const actionError =
    favoritesState.errorMessage ?? orderFlow.errorMessage ?? adminActions.errorMessage;

  const fetchError = listingError instanceof Error ? listingError.message : null;

  useEffect(() => {
    // Keep the main image in sync with the active variant images.
    setSelectedImage(activeVariantImages[0] ?? null);
  }, [activeVariantImages]);

  useEffect(() => {
    let ignore = false;

    if (listing?.categoryId == null) {
      setCategoryTrail(
        listing?.categoryName ? [{ id: null, name: listing.categoryName }] : []
      );
      return () => {};
    }

    const loadTrail = async () => {
      try {
        const categoryId = listing.categoryId;
        if (categoryId == null) return;
        const categories = await listingsClient.fetchCategoryTree();
        if (ignore) return;
        const path = findCategoryPath(categories, categoryId);
        if (path?.length) {
          setCategoryTrail(path);
        } else if (listing.categoryName) {
          setCategoryTrail([{ id: null, name: listing.categoryName }]);
        } else {
          setCategoryTrail([]);
        }
      } catch {
        if (ignore) return;
        setCategoryTrail(
          listing.categoryName ? [{ id: null, name: listing.categoryName }] : []
        );
      }
    };

    void loadTrail();

    return () => {
      ignore = true;
    };
  }, [listing?.categoryId, listing?.categoryName]);

  const handleToggleFavoriteListing = () => {
    if (!user) {
      router.push("/auth/login");
      return;
    }
    favoritesState.toggleFavoriteListing();
  };

  const handleToggleFavoriteSeller = () => {
    if (!user) {
      router.push("/auth/login");
      return;
    }
    favoritesState.toggleFavoriteSeller();
  };

  const handleOpenOrder = () => {
    orderFlow.openOrderModal();
  };

  const handleOpenOffer = () => {
    offerFlow.openOfferModal();
  };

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

  if (!listing || listingLoading) {
    return <div className="max-w-6xl mx-auto px-4 py-8">Chargement...</div>;
  }

  const safeTitle = sanitizeText(listing.title);
  const safeDescription = sanitizeText(listing.description);
  const safeReference = sanitizeText(listing.referenceCode);
  const safeCondition = sanitizeText(listing.condition);
  const safeSizes = sanitizeList(listing.sizes, " / ");
  const safeColors = sanitizeList(
    (listing.colors ?? []).map((color) => color.name)
  );
  const safeGender = sanitizeText(listing.gender);
  const safeCity = sanitizeText(listing.city);

  const galleryImages = activeVariantImages;

  const isListingUnavailableForUser = Boolean(listing.isDeleted && !isOwner);
  const activeListingCount =
    activeSellerListings.length +
    (isListingActive && !listing.isDeleted ? 1 : 0);
  const shouldShowSellerListings =
    activeListingCount >= 2 && activeSellerListings.length > 0;

  if (isListingUnavailableForUser) {
    return (
      <main className="bg-gray-50 min-h-screen">
        <AppHeader />

        <div className="max-w-3xl mx-auto px-4 py-12 text-center space-y-4">
          <h1 className="text-3xl font-semibold">Annonce supprimée</h1>
          <p className="text-neutral-700">
            Cette annonce a été supprimée et n&apos;est plus disponible.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <button
              onClick={() => router.push("/favorites")}
              className="px-6 py-3 rounded-lg bg-neutral-900 text-white font-medium hover:bg-neutral-800 transition"
            >
              Retour aux favoris
            </button>
            <button
              onClick={() => router.push("/")}
              className="px-6 py-3 rounded-lg border border-neutral-300 text-neutral-800 font-medium hover:bg-neutral-100 transition"
            >
              Explorer les annonces
            </button>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="bg-background text-foreground min-h-screen">
      <AppHeader />

      <div className="max-w-6xl mx-auto px-4 pt-4 pb-20 scale-[1] origin-top transition-transform">
{categoryTrail.length > 0 && (
  <nav
    aria-label="Fil d'Ariane"
    className="relative top-16 mb-4 text-sm text-neutral-500 flex flex-wrap gap-1"
  >
    {categoryTrail.map((segment, index) => (
      <span key={`${segment.name}-${index}`} className="flex items-center gap-1">
        {segment.id !== null ? (
          <Link
            href={`/search/results?category_id=${segment.id}`}
            className="hover:text-neutral-700 hover:underline"
          >
            {segment.name}
          </Link>
        ) : (
          <span>{segment.name}</span>
        )}
        {index < categoryTrail.length - 1 && (
          <span className="text-neutral-400">{"->"}</span>
        )}
      </span>
    ))}
  </nav>
)}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
		
<div className="mt-12">
  <ListingMediaGallery
    images={galleryImages}
    selectedImage={selectedImage}
    onSelectImage={setSelectedImage}
    onOpenLightbox={(image) => {
      const nextImage =
        image ?? activeVariantImages[0] ?? listing.imageUrl ?? null;
      setPopupImage(nextImage);
      if (nextImage) {
        setIsLightboxOpen(true);
      }
    }}
    title={safeTitle || "Annonce"}
  />
</div>


          <div className="bg-transparent p-6 rounded-2xl transition border border-transparent relative space-y-4 max-w-[420px] w-full">
            <button
              onClick={handleToggleFavoriteListing}
              className="absolute top-4 right-4 transition transform hover:scale-110"
              aria-label="Favori article"
            >
              <FaHeart
                size={26}
                className={`transition ${
                  favoritesState.isFavoriteListing
                    ? "text-red-600 scale-110"
                    : "text-gray-200 hover:text-gray-600"
                }`}
              />
            </button>



            <ListingInfoPanel
              title={safeTitle}
              price={listing.price}
              reference={safeReference}
              condition={safeCondition}
              sizes={safeSizes}
              colors={safeColors}
              gender={safeGender}
              city={safeCity}
              description={safeDescription}
              hasDescription={Boolean(listing.description)}
              showFullDescription={showFullDescription}
              shippingEnabled={listing.deliveryAvailable}
              shippingPrice={listing.shippingPrice ?? null}
              freeShippingThreshold={listing.freeShippingThreshold ?? null}
              onToggleDescription={() => setShowFullDescription((value) => !value)}
            />

            <ListingActionsPanel
              listing={listing}
              currentUser={user}
              isOwner={isOwner}
              isSeller={isSeller}
              isListingCommandable={isListingCommandable}
              orderButtonDisabled={orderButtonDisabled}
              canShowOfferButton={canShowOfferButton}
              isDeleting={adminActions.isDeleting}
              onEdit={adminActions.openEditModal}
              onDelete={adminActions.handleDeleteListing}
              onOrder={handleOpenOrder}
              onOffer={handleOpenOffer}
              actionError={actionError}
              selectedVariantId={variantSelection.selectedVariantId}
              selectedSize={variantSelection.selectedSize}
              selectedColor={variantSelection.selectedColor}
              availableColors={variantSelection.availableColors}
              onSelectSize={variantSelection.setSelectedSize}
              onSelectColor={variantSelection.setSelectedColor}
            />

            <SellerCardBox
              seller={seller}
              listingSellerId={listing.sellerId}
              isFavoriteSeller={favoritesState.isFavoriteSeller}
              onToggleFavorite={handleToggleFavoriteSeller}
            />
          </div>
        </div>

        {shouldShowSellerListings ? (
          <SellerOtherListingsSection listings={activeSellerListings} />
        ) : null}
      </div>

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
        onClose={() => {
          offerFlow.closeOfferModal();
          offerFlow.clearError();
        }}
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
        isOpen={isLightboxOpen}
        image={popupImage}
        alt={`Aperçu de ${safeTitle || "l'annonce"}`}
        onClose={() => setIsLightboxOpen(false)}
      />

      <NewListingModal
        open={adminActions.isEditModalOpen}
        listing={listing}
        onClose={adminActions.closeEditModal}
        onSuccess={() => {
          void refetchListing();
          adminActions.closeEditModal();
        }}
      />
    </main>
  );
}
