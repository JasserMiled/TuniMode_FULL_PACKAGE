"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { ApiService } from "@/src/services/api";
import { User } from "@/src/models/User";
import { Listing } from "@/src/models/Listing";
import ListingsGrid from "@/src/components/ListingsGrid";
import AppHeader from "@/src/components/AppHeader";
import { useAuth } from "@/src/context/AuthContext";
import VendorCard from "@/src/components/VendorCard";
import ClientCard from "@/src/components/ClientCard";
import TabMenu from "@/src/components/TabMenu";
import RatingStars from "@/src/components/RatingStars";
import { Review } from "@/src/models/Review";
import Link from "next/link";


export default function ProfilePage() {
  const params = useParams<{ id: string }>();
  const { user: currentUser } = useAuth();

  const userId = Number(params?.id);

  const [user, setUser] = useState<User | null>(null);
  const [listings, setListings] = useState<Listing[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [activeTab, setActiveTab] = useState<"annonces" | "avis">("annonces");
  const [error, setError] = useState<string | null>(null);
  const [listingsLoading, setListingsLoading] = useState(false);
  const [hasMoreListings, setHasMoreListings] = useState(false);
  const [listingsPage, setListingsPage] = useState(0);
  const [reviewsPage, setReviewsPage] = useState(0);
  const [reviewsLoading, setReviewsLoading] = useState(false);
  const [hasMoreReviews, setHasMoreReviews] = useState(false);
  const LISTINGS_PAGE_SIZE = 15;
  const REVIEWS_PAGE_SIZE = 10;

  const isSellerProfile = user?.role === "seller";
  const isCurrentUser = currentUser?.id === userId;

  useEffect(() => {
    if (!userId || Number.isNaN(userId)) {
      setError("Identifiant utilisateur invalide");
      return;
    }

    ApiService.fetchUserProfile(userId)
      .then((profile) => {
        setUser(profile);
        setError(null);
      })
      .catch((e) => setError(e.message));
  }, [userId]);

  const loadListingsPage = useCallback(
    async (pageToLoad: number) => {
      if (!userId || !user || user.role !== "seller") return;

      setListingsLoading(true);

      try {
        const data = await ApiService.fetchUserListings(userId, {
          limit: LISTINGS_PAGE_SIZE,
          offset: pageToLoad * LISTINGS_PAGE_SIZE,
        });

        setListings((prev) => (pageToLoad === 0 ? data : [...prev, ...data]));
        setHasMoreListings(data.length === LISTINGS_PAGE_SIZE);
      } catch (err) {
        if (pageToLoad === 0) {
          setListings([]);
        }
        setHasMoreListings(false);
        console.error("Failed to load seller listings", err);
      } finally {
        setListingsLoading(false);
      }
    },
    [LISTINGS_PAGE_SIZE, user, userId]
  );

  const loadReviewsPage = useCallback(
    async (pageToLoad: number) => {
      if (!userId || !user) return;

      setReviewsLoading(true);

      try {
        const data = await ApiService.fetchUserReviews(userId, {
          limit: REVIEWS_PAGE_SIZE,
          offset: pageToLoad * REVIEWS_PAGE_SIZE,
        });

        setReviews((prev) => (pageToLoad === 0 ? data : [...prev, ...data]));
        setHasMoreReviews(data.length === REVIEWS_PAGE_SIZE);
      } catch (err) {
        if (pageToLoad === 0) {
          setReviews([]);
        }
        setHasMoreReviews(false);
        console.error("Failed to load user reviews", err);
      } finally {
        setReviewsLoading(false);
      }
    },
    [REVIEWS_PAGE_SIZE, user, userId]
  );

  useEffect(() => {
    if (!userId || !user) return;

    setReviews([]);
    setReviewsPage(0);
    setHasMoreReviews(false);
    void loadReviewsPage(0);
  }, [userId, user, loadReviewsPage]);

  useEffect(() => {
    if (!userId || !user) return;

    if (user.role !== "seller") {
      setListings([]);
      setHasMoreListings(false);
      setListingsPage(0);
      return;
    }

    setListings([]);
    setListingsPage(0);
    setHasMoreListings(false);
    void loadListingsPage(0);
  }, [user, userId, loadListingsPage]);

  const handleLoadMoreListings = () => {
    if (listingsLoading || !hasMoreListings) return;

    const nextPage = listingsPage + 1;
    setListingsPage(nextPage);
    void loadListingsPage(nextPage);
  };

  const handleLoadMoreReviews = () => {
    if (reviewsLoading || !hasMoreReviews) return;

    const nextPage = reviewsPage + 1;
    setReviewsPage(nextPage);
    void loadReviewsPage(nextPage);
  };

  const getInitials = (name?: string | null) => {
    if (!name) return "?";

    const parts = name
      .split(" ")
      .map((part) => part.trim())
      .filter(Boolean);

    const initials = parts.map((part) => part[0]?.toUpperCase() ?? "").join("");
    return initials.slice(0, 2) || "?";
  };

  useEffect(() => {
    setActiveTab("avis");
  }, [userId]);

  return (
    <main className="bg-gray-50 min-h-screen">
      <AppHeader />

      <div className="max-w-6xl mx-auto px-4 py-6 space-y-6">
        {error && <p className="text-red-600">{error}</p>}

        {user &&
          (isSellerProfile ? (
            <VendorCard
              userId={user.id}
              sellerId={user.sellerId!}        // 👈 sellers.id
              name={user.name}
              avatarUrl={user.avatarUrl}
              rating={user.rating ?? null}
              reviewsCount={user.reviewsCount ?? 0}
              address={user.address}
              showEditButton={isCurrentUser}
              avatarSize={80}
              padding="p-5"
            />
          ) : (
            <ClientCard
              clientId={userId}
              name={user.name}
              avatarUrl={user.avatarUrl}
              rating={user.rating ?? null}
              reviewsCount={user.reviewsCount ?? reviews.length}
              address={user.address}
              avatarSize={80}
              padding="p-5"
              showEditButton={isCurrentUser}
            />
          ))}

        {user?.description && (
          <div className="p-2 -mt-3 ml-4">
            <h2 className="text-lg font-semibold mb-2 text-neutral-800">
              À propos de la boutique
            </h2>
            <p className="text-neutral-700 whitespace-pre-line">{user.description}</p>
          </div>
        )}

        <TabMenu
          activeKey={activeTab}
          onChange={setActiveTab}
          tabs={[
            { key: "annonces", label: "Annonces", hidden: !isSellerProfile },
            { key: "avis", label: "Avis" },
          ]}
        />

        {isSellerProfile && activeTab === "annonces" && (
          <>
            {listingsLoading && listings.length === 0 ? (
              <p className="text-neutral-500 py-6">Chargement...</p>
            ) : listings.length === 0 ? (
              <p className="text-neutral-500 py-6">
                Cet utilisateur n&apos;a pas encore publié d&apos;annonce.
              </p>
            ) : (
              <>
                <ListingsGrid
                  listings={listings}
                  columns={{ base: 2, sm: 3, md: 4, lg: 5 }}
                />

                {(hasMoreListings || listingsLoading) && (
                  <div className="flex justify-center mt-8">
                    <button
                      onClick={handleLoadMoreListings}
                      disabled={listingsLoading}
                      className="px-6 py-3 rounded-full border border-neutral-900 text-neutral-900 font-medium hover:bg-neutral-900 hover:text-white transition disabled:opacity-50"
                    >
                      {listingsLoading ? "Chargement..." : "Voir plus"}
                    </button>
                  </div>
                )}
              </>
            )}
          </>
        )}

        {activeTab === "avis" && (
          <div className="space-y-4">
            {reviewsLoading && reviews.length === 0 ? (
              <p className="text-neutral-500 text-center">Chargement...</p>
            ) : reviews.length === 0 ? (
              <p className="text-neutral-500 text-center">
                Cet utilisateur n’a pas encore reçu d’avis.
              </p>
            ) : (
              <>
                {reviews.map((review) => (
                  <div key={review.id} className="bg-gray-100 rounded-xl p-4 shadow-md">
                    <div className="flex items-start gap-3">
                      {review.reviewerId ? (
                        <Link
                          href={`/profile/${review.reviewerId}`}
                          className="w-10 h-10 rounded-full bg-white border border-neutral-200 flex items-center justify-center overflow-hidden text-sm font-semibold text-neutral-600 hover:shadow"
                          aria-label={`Voir le profil de ${review.reviewerName ?? "l'utilisateur"}`}
                        >
                          {review.reviewerAvatarUrl ? (
                            <img
                              src={review.reviewerAvatarUrl}
                              alt={`Avatar de ${review.reviewerName ?? "l'utilisateur"}`}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <span>{getInitials(review.reviewerName)}</span>
                          )}
                        </Link>
                      ) : (
                        <div className="w-10 h-10 rounded-full bg-white border border-neutral-200 flex items-center justify-center overflow-hidden text-sm font-semibold text-neutral-600">
                          {review.reviewerAvatarUrl ? (
                            <img
                              src={review.reviewerAvatarUrl}
                              alt={`Avatar de ${review.reviewerName ?? "l'utilisateur"}`}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <span>{getInitials(review.reviewerName)}</span>
                          )}
                        </div>
                      )}

                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <RatingStars rating={review.rating} size="md" />

                          <span className="text-neutral-500 text-sm">
                            {new Date(review.createdAt).toLocaleDateString()}
                          </span>
                        </div>

                        {review.reviewerName && (
                          review.reviewerId ? (
                            <Link
                              href={`/profile/${review.reviewerId}`}
                              className="mt-1 inline-block text-neutral-700 text-sm hover:underline"
                            >
                              — {review.reviewerName}
                            </Link>
                          ) : (
                            <p className="mt-1 text-neutral-700 text-sm">— {review.reviewerName}</p>
                          )
                        )}

                        {review.orderReference && (
                          <p className="text-neutral-500 text-sm mt-2">
                            Commande : {review.orderReference}
                          </p>
                        )}

                        {review.comment && (
                          <p className="mt-2 text-neutral-800">{review.comment}</p>
                        )}
                      </div>
                    </div>
                  </div>
                ))}

                {(hasMoreReviews || reviewsLoading) && (
                  <div className="flex justify-center mt-4">
                    <button
                      onClick={handleLoadMoreReviews}
                      disabled={reviewsLoading}
                      className="px-6 py-3 rounded-full border border-neutral-900 text-neutral-900 font-medium hover:bg-neutral-900 hover:text-white transition disabled:opacity-50"
                    >
                      {reviewsLoading ? "Chargement..." : "Voir plus"}
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        )}
      </div>
    </main>
  );
}
