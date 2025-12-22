"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Listing } from "@/src/models/Listing";
import { User } from "@/src/models/User";
import { FavoriteCollections } from "@/src/models/Favorite";
import { useAuth } from "@/src/context/AuthContext";
import { listingsClient } from "@/src/services/listingsClient";
import { ordersClient } from "@/src/services/ordersClient";
import { messagesClient } from "@/src/services/messagesClient";
import AppHeader from "@/src/components/AppHeader";
import ListingsGrid from "@/src/components/ListingsGrid";
import OrderModal from "@/src/components/OrderModal";
import OfferModal from "@/src/components/OfferModal";
import { FaHeart } from "react-icons/fa";
import VendorCard from "@/src/components/VendorCard";
import NewListingModal from "@/src/components/NewListingModal";
import Button from "@/src/components/Button";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  favoritesQueryOptions,
  listingDetailQueryOptions,
  userListingsQueryOptions,
  userProfileQueryOptions,
} from "@/src/services/queries";
import { queryKeys } from "@/src/services/queryKeys";
import { sanitizeList, sanitizeText } from "@/src/utils/sanitize";
export default function ListingDetailPage() {
  const params = useParams<{ id: string }>();
  const { user } = useAuth();
  const router = useRouter();
  const queryClient = useQueryClient();

  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isPermanentDeleting, setIsPermanentDeleting] = useState(false);
  // Popup state
  const [isOpen, setIsOpen] = useState(false);
  const [popupImage, setPopupImage] = useState<string | null>(null);
  const [isOrderModalOpen, setIsOrderModalOpen] = useState(false);
  const [orderQuantity, setOrderQuantity] = useState(1);
  const [selectedSize, setSelectedSize] = useState<string | null>(null);
  const [deliveryMode, setDeliveryMode] = useState<"retrait" | "livraison">(
    "retrait"
  );
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [deliveryPhone, setDeliveryPhone] = useState("");
  const [useProfileContact, setUseProfileContact] = useState(false);
  const [isOrdering, setIsOrdering] = useState(false);
  const [isOfferModalOpen, setIsOfferModalOpen] = useState(false);
  const [offerQuantity, setOfferQuantity] = useState(1);
  const [offerAmount, setOfferAmount] = useState(0);
  const [offerNote, setOfferNote] = useState("");
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [showFullDescription, setShowFullDescription] = useState(false);

  const isClient = user?.role === "client";
  const isSeller = user?.role === "seller";
  const listingId = Number(params?.id);

  const {
    data: listing,
    error: listingError,
    isLoading: listingLoading,
    refetch: refetchListing,
  } = useQuery(listingDetailQueryOptions(Number.isNaN(listingId) ? null : listingId));
  const fetchError = listingError instanceof Error ? listingError.message : null;
  const loadListing = () => refetchListing();

  const {
    data: sellerListings = [],
  } = useQuery({
    ...userListingsQueryOptions(listing?.sellerId ?? null),
    queryKey: queryKeys.userListings(listing?.sellerId ?? null, { scope: "listing-detail" }),
    enabled: Boolean(listing?.sellerId),
    select: (data) => data.filter((item) => item.id !== listingId),
  });

  const { data: seller } = useQuery({
    ...userProfileQueryOptions(listing?.userId ?? null),
    queryKey: queryKeys.userProfile(listing?.userId ?? null),
  });

  const favoritesQuery = useQuery({
    ...favoritesQueryOptions(),
    enabled: Boolean(user),
  });

  const [favoriteListingOverride, setFavoriteListingOverride] = useState<boolean | null>(null);
  const [favoriteSellerOverride, setFavoriteSellerOverride] = useState<boolean | null>(null);

  const favoritesData = favoritesQuery.data;

  const derivedIsFavoriteListing = useMemo(() => {
    if (!listing?.id || !favoritesData) return false;
    return favoritesData.listings.some((fav) => fav.id === listing.id);
  }, [favoritesData, listing?.id]);

  const derivedIsFavoriteSeller = useMemo(() => {
    if (!seller?.sellerId || !favoritesData) return false;
    return favoritesData.sellers.some((fav) => fav.sellerId === seller.sellerId);
  }, [favoritesData, seller?.sellerId]);

  const isFavoriteListing = favoriteListingOverride ?? derivedIsFavoriteListing;
  const isFavoriteSeller = favoriteSellerOverride ?? derivedIsFavoriteSeller;

  const updateFavoritesCache = (updater: (prev: FavoriteCollections) => FavoriteCollections) => {
    queryClient.setQueryData(
      queryKeys.favorites(undefined),
      (prev: FavoriteCollections | undefined) =>
        updater(prev ?? { listings: [], sellers: [] })
    );
  };

  useEffect(() => {
    if (listing) {
      setSelectedImage(listing.imageUrls?.[0] ?? listing.imageUrl ?? null);
    }
  }, [listing]);
  useEffect(() => {
    if (listing?.sizes?.length) {
      setSelectedSize(listing.sizes[0]);
    }
  }, [listing?.sizes]);

  const hasProfileContact = Boolean(user?.address || user?.phone);

  const openOrderModal = () => {
    if (!user) {
      router.push("/auth/login");
      return;
    }

    if (!isClient) {
      setActionError("Seuls les clients peuvent passer une commande.");
      return;
    }

    setOrderQuantity(1);
    setSelectedSize(listing?.sizes?.[0] ?? null);
    setDeliveryMode("retrait");
    setUseProfileContact(false);
    setDeliveryAddress(user?.address ?? "");
    setDeliveryPhone(user?.phone ?? "");
    setActionError(null);
    setIsOrderModalOpen(true);
  };

  const openOfferModal = () => {
    if (!user) {
      router.push("/auth/login");
      return;
    }

    if (!isClient) {
      setActionError("Seuls les clients peuvent faire une offre.");
      return;
    }

    if (!listing) return;

    setOfferQuantity(1);
    setOfferAmount(Number((listing.price * 0.3).toFixed(2)));
    setOfferNote("");
    setActionError(null);
    setIsOfferModalOpen(true);
  };

  const toggleProfileContact = (checked: boolean) => {
    setUseProfileContact(checked);
    if (checked) {
      setDeliveryAddress(user?.address ?? "");
      setDeliveryPhone(user?.phone ?? "");
    }
  };

  const toggleFavoriteListing = async () => {
    if (!user) {
      router.push("/auth/login");
      return;
    }

    if (!listing) return;

    setActionError(null);
    const nextState = !isFavoriteListing;
    setFavoriteListingOverride(nextState);

    try {
      const ok = nextState
        ? await listingsClient.addFavoriteListing(listing.id)
        : await listingsClient.removeFavoriteListing(listing.id);

      if (!ok) {
        throw new Error("Impossible de mettre à jour les favoris.");
      }
      updateFavoritesCache((prev) => ({
        ...prev,
        listings: nextState
          ? [...prev.listings.filter((item) => item.id !== listing.id), listing]
          : prev.listings.filter((item) => item.id !== listing.id),
      }));
      setFavoriteListingOverride(null);
    } catch (err: any) {
      setFavoriteListingOverride(null);
      setActionError(err?.message ?? "Impossible de mettre à jour les favoris.");
    }
  };

  const toggleFavoriteSeller = async () => {
  if (!user) {
    router.push("/auth/login");
    return;
  }

  if (!seller?.sellerId) {
    console.error("SELLER ID MISSING", seller);
    return;
  }

  setActionError(null);
  const nextState = !isFavoriteSeller;
  setFavoriteSellerOverride(nextState);

  try {
    const ok = nextState
      ? await listingsClient.addFavoriteSeller(seller.sellerId)   // ✅ sellers.id
      : await listingsClient.removeFavoriteSeller(seller.sellerId);

    if (!ok) {
      throw new Error("Impossible de mettre à jour les favoris vendeur.");
    }
    if (seller) {
      updateFavoritesCache((prev) => ({
        ...prev,
        sellers: nextState
          ? [...prev.sellers.filter((item) => item.sellerId !== seller.sellerId), seller]
          : prev.sellers.filter((item) => item.sellerId !== seller.sellerId),
      }));
    }
    setFavoriteSellerOverride(null);
  } catch (err: any) {
    setFavoriteSellerOverride(null);
    setActionError(
      err?.message ?? "Impossible de mettre à jour les favoris vendeur."
    );
  }
};

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!listing) return;

    if (
      deliveryMode === "livraison" &&
      (!deliveryAddress.trim() || !deliveryPhone.trim())
    ) {
      setActionError(
        "Merci de renseigner l'adresse et le téléphone pour la livraison."
      );
      return;
    }

    setActionError(null);
    setIsOrdering(true);

    try {
      await ordersClient.createOrder({
        listingId: listing.id,
        quantity: orderQuantity,
        receptionMode: deliveryMode,
        size: selectedSize ?? undefined,
        shippingAddress: deliveryMode === "livraison" ? deliveryAddress : undefined,
        phone: deliveryMode === "livraison" ? deliveryPhone : undefined,
      });

      setIsOrderModalOpen(false);
      router.push("/orders");
    } catch (err: any) {
      setActionError(err.message ?? "Impossible de passer la commande.");
    } finally {
      setIsOrdering(false);
    }
  };

  const handleSubmitOffer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!listing) return;

    setActionError(null);
    setIsOrdering(true);

    try {
      await messagesClient.sendOffer({
        listingId: listing.id,
        quantity: offerQuantity,
        amount: offerAmount,
        note: offerNote || undefined,
      });

      setIsOfferModalOpen(false);
      setOfferNote("");
      router.push("/orders");
    } catch (err: any) {
      setActionError(err.message ?? "Impossible d'envoyer l'offre.");
    } finally {
      setIsOrdering(false);
    }
  };

  const handleDeleteListing = async () => {
    if (!listing) return;
    const confirmed = window.confirm(
      "Voulez-vous vraiment supprimer cette annonce ?"
    );
    if (!confirmed) return;

    setIsDeleting(true);
    setActionError(null);
    try {
      const ok = await listingsClient.deleteListing(listing.id);
      if (ok) {
        queryClient.removeQueries({ queryKey: queryKeys.listing(listing.id) });
        queryClient.invalidateQueries({ queryKey: queryKeys.listings(undefined) });
        router.push("/dashboard/listings");
      } else {
        setActionError("Suppression impossible pour le moment.");
      }
    } catch (e: any) {
      setActionError(e.message ?? "Suppression impossible pour le moment.");
    } finally {
      setIsDeleting(false);
    }
  };

  const handlePermanentDeleteListing = async () => {
    if (!listing) return;
    const confirmed = window.confirm(
      "Cette action supprimera définitivement l'annonce et ses données. Continuer ?"
    );
    if (!confirmed) return;

    setIsPermanentDeleting(true);
    setActionError(null);

    try {
      const ok = await listingsClient.deleteListingPermanently(listing.id);

      if (ok) {
        queryClient.removeQueries({ queryKey: queryKeys.listing(listing.id) });
        queryClient.invalidateQueries({ queryKey: queryKeys.listings(undefined) });
        router.push("/dashboard/listings");
      } else {
        setActionError("Suppression définitive impossible pour le moment.");
      }
    } catch (e: any) {
      setActionError(
        e.message ?? "Suppression définitive impossible pour le moment."
      );
    } finally {
      setIsPermanentDeleting(false);
    }
  };

  const isOwner = Boolean(user?.id && listing?.sellerId === user.id);
  const isListingUnavailableForUser = Boolean(listing?.isDeleted && !isOwner);

  if (fetchError)
    return <div className="max-w-6xl mx-auto px-4 py-8 text-red-600">{fetchError}</div>;

  if (!listing || listingLoading)
    return <div className="max-w-6xl mx-auto px-4 py-8">Chargement...</div>;

  const safeTitle = sanitizeText(listing.title);
  const safeDescription = sanitizeText(listing.description);
  const safeReference = sanitizeText(listing.referenceCode);
  const safeCondition = sanitizeText(listing.condition);
  const safeSizes = sanitizeList(listing.sizes, " / ");
  const safeColors = sanitizeList(listing.colors);
  const safeGender = sanitizeText(listing.gender);
  const safeCity = sanitizeText(listing.city);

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
    <main className="bg-gray-50 min-h-screen">
      <AppHeader />


	  <div className="max-w-6xl mx-auto px-4 pt-8 pb-20 scale-[1] origin-top transition-transform">


        {/* ---------------------------------------------------
            GRID: LEFT (image container) + RIGHT (details container)
        --------------------------------------------------- */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">

          {/* ---------------------- LEFT BIG CONTAINER ---------------------- */}
<div className="bg-gray-50 p-4 rounded-2xl shadow-md hover:shadow-lg transition border border-gray-200 space-y-4 self-start min-h-[650px]">

            {/* MAIN IMAGE */}
           <div
  className="rounded-xl overflow-hidden bg-transparent cursor-zoom-in border border-gray-300"
  onClick={() => {
    setPopupImage(selectedImage);
    setIsOpen(true);
  }}
>
  <img
    src={selectedImage || "/placeholder-listing.svg"}
    alt={safeTitle || "Annonce"}
    className="w-full h-[520px] object-contain bg-transparent"
  />
</div>

{/* MINIATURES */}
<div className="flex gap-4 mt-2">
  {listing.imageUrls?.map((img) => (
  <button
    key={img}
    onClick={() => setSelectedImage(img)}
      className={`w-24 h-24 border-2 rounded-xl overflow-hidden transition ${
        selectedImage === img
          ? "border-blue-600"
          : "border-neutral-300 hover:border-neutral-400"
      }`}
    >
      <img
        src={img}
        alt=""
        className="w-full h-full object-cover"
      />
    </button>
  ))}
</div>


          </div>

          {/* ---------------------- RIGHT BIG CONTAINER ---------------------- */}
<div className="bg-gray-50 p-6 rounded-2xl shadow-md hover:shadow-lg transition border border-gray-200 relative space-y-4 max-w-[420px] w-full">

            {/* ❤️ Favorite Button for ARTICLE */}
            <button
              onClick={toggleFavoriteListing}
              className="absolute top-4 right-4 transition transform hover:scale-110"
              aria-label="Favori article"
            >
              <FaHeart
                size={26}
                className={`transition ${
                  isFavoriteListing ? "text-red-600 scale-110" : "text-gray-200"
                }`}
              />
            </button>


            <h1 className="text-2xl font-semibold">{safeTitle}</h1>
            <p className="text-[#036BC3] font-semibold text-2xl">
              {listing.price} DT
            </p>

            {/* PRODUCT INFO */}
<div className="bg-gray-60 rounded-xl p-5  border border-gray-200 space-y-2 text-sm">
              <p className="flex justify-between"><span>Référence</span><span>{safeReference || "—"}</span></p>
              <p className="flex justify-between"><span>État</span><span>{safeCondition || "—"}</span></p>
              <p className="flex justify-between"><span>Tailles</span><span>{safeSizes || "—"}</span></p>
              <p className="flex justify-between"><span>Couleurs</span><span>{safeColors || "—"}</span></p>
              <p className="flex justify-between"><span>Genre</span><span>{safeGender || "—"}</span></p>
              <p className="flex justify-between"><span>Ville</span><span>{safeCity || "—"}</span></p>
            </div>

            {/* DESCRIPTION */}
 {/* DESCRIPTION */}
<div>
  <h3 className="font-semibold mb-1">Description</h3>

  <p
    className={`text-neutral-700 whitespace-pre-line break-words transition-all ${
      showFullDescription ? "" : "line-clamp-2"
    }`}
  >
    {safeDescription}
  </p>

  {/* VOIR PLUS / MOINS */}
  {listing.description && (
    <button
      onClick={() => setShowFullDescription((v) => !v)}
      className="text-[#036BC3] font-bold mt-1 hover:underline"
    >
      {showFullDescription ? "Voir moins" : "Voir plus"}
    </button>
  )}
</div>



            {actionError && (
              <p className="text-red-600 text-sm">{actionError}</p>
            )}
       {/* SELLER BOX */}


            {/* BUTTONS */}
            {isOwner ? (
              listing.isDeleted ? (
                <div className="flex flex-col gap-3">
                  <button
                    onClick={() => setIsEditModalOpen(true)}
                    className="px-5 py-3 bg-blue-600 text-white font-medium rounded-lg w-full"
                  >
                    Republier l'annonce
                  </button>
                  <button
                    onClick={handlePermanentDeleteListing}
                    disabled={isPermanentDeleting}
                    className="px-5 py-3 bg-red-700 text-white font-medium rounded-lg w-full disabled:opacity-60"
                  >
                    {isPermanentDeleting
                      ? "Suppression définitive..."
                      : "Supprimer définitivement"}
                  </button>
                </div>
              ) : (
                <div className="flex flex-col sm:flex-row gap-3">
                  <button
                    onClick={() => setIsEditModalOpen(true)}
                    className="px-5 py-3 bg-blue-600 text-white font-medium rounded-lg w-full"
                  >
                    Modifier
                  </button>
                  <button
                    onClick={handleDeleteListing}
                    disabled={isDeleting}
                    className="px-5 py-3 bg-red-600 text-white font-medium rounded-lg w-full disabled:opacity-60"
                  >
                    {isDeleting ? "Suppression..." : "Supprimer"}
                  </button>
                </div>
              )
            ) : (

              <div className="flex flex-col gap-3 mt-5">
                <Button
                  size="md"
                  variant="primary"
                  onClick={openOrderModal}
                  disabled={Boolean(user && !isClient)}
                  className="w-full py-3"
                  style={{ opacity: user && !isClient ? 0.5 : 1 }}
                >
                  {isSeller ? "Seuls les clients peuvent commander" : "Commander"}
                </Button>
                <Button
                  size="md"
                  variant="secondary"
                  onClick={openOfferModal}
                  disabled={Boolean(user && !isClient)}
                  className="w-full py-3"
                  style={{ opacity: user && !isClient ? 0.5 : 1 }}
                >
                  {isSeller ? "Seuls les clients peuvent faire une offre" : "Faire une offre"}
                </Button>
              </div>

            )}
<div className="relative  mt-7">
  {/* ❤️ Favorite Seller Button */}
  <button
    onClick={toggleFavoriteSeller}
    className="absolute top-2 right-2 hover:scale-110 transition"
    aria-label="Favori vendeur"
  >
    <FaHeart
      size={22}
      className={isFavoriteSeller ? "text-red-500" : "text-gray-300"}
    />
  </button>

  {/* Seller Card */}
{seller && (
  <VendorCard
    userId={seller.id}
    sellerId={seller.sellerId ?? listing?.sellerId ?? undefined}
    name={seller.name}
    avatarUrl={seller.avatarUrl}
    rating={seller.rating}
    reviewsCount={seller.reviewsCount}
  />
)}
</div>
     

          </div>

        </div>

        {/* OTHER SELLER ITEMS */}
        {sellerListings.length > 0 && (
          <div className="mt-16">
            <h2 className="text-xl font-semibold mb-4">
              Autres articles du vendeur
            </h2>

<div className="w-full flex justify-center">
  <div className="scale-[1] origin-top">
<ListingsGrid
  listings={sellerListings}
  columns={{ base: 2, sm: 2, md: 4, lg: 4 }}
  rows={{ base: 1, md: 1, lg: 1 }}
/>
  </div>
</div>

          </div>
        )}
      </div>

      <OrderModal
        isOpen={isOrderModalOpen}
        listing={listing}
        orderQuantity={orderQuantity}
        onClose={() => setIsOrderModalOpen(false)}
        onSubmit={handleSubmitOrder}
        selectedSize={selectedSize}
        setOrderQuantity={setOrderQuantity}
        setSelectedSize={setSelectedSize}
        deliveryMode={deliveryMode}
        setDeliveryMode={setDeliveryMode}
        deliveryAddress={deliveryAddress}
        setDeliveryAddress={setDeliveryAddress}
        deliveryPhone={deliveryPhone}
        setDeliveryPhone={setDeliveryPhone}
        hasProfileContact={hasProfileContact}
        useProfileContact={useProfileContact}
        toggleProfileContact={toggleProfileContact}
        isSubmitting={isOrdering}
      />

      <OfferModal
        isOpen={isOfferModalOpen}
        listing={listing}
        quantity={offerQuantity}
        amount={offerAmount}
        note={offerNote}
        onClose={() => setIsOfferModalOpen(false)}
        onSubmit={handleSubmitOffer}
        setQuantity={setOfferQuantity}
        setAmount={setOfferAmount}
        setNote={setOfferNote}
        isSubmitting={isOrdering}
      />

      {/* POPUP IMAGE FULLSCREEN */}
      {isOpen && popupImage && (
        <div
          className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center"
          onClick={() => setIsOpen(false)}
        >
          <div
            className="relative max-w-5xl max-h-[90vh] p-4"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setIsOpen(false)}
              className="absolute -top-10 right-0 text-white text-3xl font-bold"
            >
              ×
            </button>

            <img
              src={popupImage}
              alt="Preview"
              className="max-w-full max-h-[90vh] object-contain rounded-xl"
            />
          </div>
        </div>
      )}

      <NewListingModal
        open={isEditModalOpen}
        listing={listing}
        onClose={() => setIsEditModalOpen(false)}
        onSuccess={() => {
          void loadListing();
          setIsEditModalOpen(false);
        }}
      />
    </main>
  );
}
