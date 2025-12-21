"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams } from "next/navigation";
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
import { authClient } from "@/src/services/authClient";
import { listingsClient } from "@/src/services/listingsClient";
import { reviewsClient } from "@/src/services/reviewsClient";
import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { queryKeys } from "@/src/services/queryKeys";
import {
  userListingsQueryOptions,
  userProfileQueryOptions,
  userReviewsQueryOptions,
} from "@/src/services/queries";
import { sanitizeText } from "@/src/utils/sanitize";


export default function ProfilePage() {
  const params = useParams<{ id: string }>();
  const { user: currentUser } = useAuth();

  const userId = Number(params?.id);

  const [activeTab, setActiveTab] = useState<"annonces" | "avis">("avis");
  const LISTINGS_PAGE_SIZE = 15;
  const REVIEWS_PAGE_SIZE = 10;

  const {
    data: user,
    error: profileError,
    isLoading: profileLoading,
  } = useQuery(userProfileQueryOptions(Number.isNaN(userId) ? null : userId));

  const profileErrorMessage =
    profileError instanceof Error ? profileError.message : null;

  const isSellerProfile = user?.role === "seller";
  const isCurrentUser = currentUser?.id === userId;

  const listingsQuery = useInfiniteQuery({
    ...userListingsQueryOptions(userId, {
      limit: LISTINGS_PAGE_SIZE,
      offset: 0,
    }),
    queryKey: queryKeys.userListings(userId, { limit: LISTINGS_PAGE_SIZE }),
    enabled: Boolean(userId) && isSellerProfile,
    getNextPageParam: (lastPage, pages) =>
      lastPage.length === LISTINGS_PAGE_SIZE
        ? pages.length * LISTINGS_PAGE_SIZE
        : undefined,
    initialPageParam: 0,
    queryFn: ({ pageParam }) =>
      listingsClient.fetchUserListings(userId, {
        limit: LISTINGS_PAGE_SIZE,
        offset: Number(pageParam) || 0,
      }),
  });

  const listings = useMemo(
    () => (listingsQuery.data?.pages ?? []).flat(),
    [listingsQuery.data?.pages]
  );

  const listingsLoading = listingsQuery.isLoading;
  const hasMoreListings = listingsQuery.hasNextPage ?? false;
  const loadMoreListings = () => {
    if (!hasMoreListings || listingsQuery.isFetchingNextPage) return;
    void listingsQuery.fetchNextPage();
  };

  const reviewsQuery = useInfiniteQuery({
    ...userReviewsQueryOptions(userId, {
      limit: REVIEWS_PAGE_SIZE,
      offset: 0,
    }),
    queryKey: queryKeys.userReviews(userId, { limit: REVIEWS_PAGE_SIZE }),
    enabled: Boolean(userId),
    getNextPageParam: (lastPage, pages) =>
      lastPage.length === REVIEWS_PAGE_SIZE
        ? pages.length * REVIEWS_PAGE_SIZE
        : undefined,
    initialPageParam: 0,
    queryFn: ({ pageParam }) =>
      reviewsClient.fetchUserReviews(userId, {
        limit: REVIEWS_PAGE_SIZE,
        offset: Number(pageParam) || 0,
      }),
  });

  const reviews = useMemo(
    () => (reviewsQuery.data?.pages ?? []).flat(),
    [reviewsQuery.data?.pages]
  );

  const reviewsLoading = reviewsQuery.isLoading;
  const hasMoreReviews = reviewsQuery.hasNextPage ?? false;
  const loadMoreReviews = () => {
    if (!hasMoreReviews || reviewsQuery.isFetchingNextPage) return;
    void reviewsQuery.fetchNextPage();
  };

  useEffect(() => {
    if (!user) return;

    if (user.role === "seller") {
      setActiveTab("annonces");
    } else {
      setActiveTab("avis");
    }
  }, [user]);

useEffect(() => {
  if (!userId || Number.isNaN(userId)) {
    setError("Identifiant utilisateur invalide");
    return;
  }

  authClient.fetchUserProfile(userId)
    .then((profile) => {
      setUser(profile);
      setError(null);
    })
    .catch((e) => setError(e.message));
}, [userId]);
  
  useEffect(() => {
  if (!user) return;

  if (user.role === "seller") {
    setActiveTab("annonces");
  } else {
    setActiveTab("avis");
  }
}, [user]);


  const getInitials = (name?: string | null) => {
    if (!name) return "?";

    const parts = name
      .split(" ")
      .map((part) => part.trim())
      .filter(Boolean);

    const initials = parts.map((part) => part[0]?.toUpperCase() ?? "").join("");
    return initials.slice(0, 2) || "?";
  };
  const safeUserName = sanitizeText(user?.name);
  const safeUserDescription = sanitizeText(user?.description);

  return (
    <main className="bg-gray-50 min-h-screen">
      <AppHeader />

      <div className="max-w-6xl mx-auto px-4 py-6 space-y-6">
        {profileErrorMessage && <p className="text-red-600">{profileErrorMessage}</p>}
        {profileLoading && <p className="text-neutral-600">Chargement...</p>}

        {user &&
          (isSellerProfile ? (
            <VendorCard
              userId={user.id}
              sellerId={user.sellerId!}        // 👈 sellers.id
              name={safeUserName}
              avatarUrl={user.avatarUrl}
              rating={user.rating ?? null}
              reviewsCount={user.reviewsCount ?? 0}
              address={sanitizeText(user.address)}
              showEditButton={isCurrentUser}
              avatarSize={80}
              padding="p-5"
            />
          ) : (
            <ClientCard
              clientId={userId}
              name={safeUserName}
              avatarUrl={user.avatarUrl}
              rating={user.rating ?? null}
              reviewsCount={user.reviewsCount ?? reviews.length}
              address={sanitizeText(user.address)}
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
            <p className="text-neutral-700 whitespace-pre-line">{"«"}{safeUserDescription}{"»"}</p>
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

                {(hasMoreListings || listingsQuery.isFetchingNextPage) && (
                  <div className="flex justify-center mt-8">
                    <button
                      onClick={loadMoreListings}
                      disabled={listingsLoading || listingsQuery.isFetchingNextPage}
                      className="px-6 py-3 rounded-full border border-neutral-900 text-neutral-900 font-medium hover:bg-neutral-900 hover:text-white transition disabled:opacity-50"
                    >
                      {listingsQuery.isFetchingNextPage ? "Chargement..." : "Voir plus"}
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
                {reviews.map((review) => {
                  const reviewerName = sanitizeText(review.reviewerName);
                  const safeComment = sanitizeText(review.comment);
                  const safeOrderRef = sanitizeText(review.orderReference);

                  return (
                  <div key={review.id} className="bg-gray-100 rounded-xl p-4 shadow-md">
                    <div className="flex items-start gap-3">
                      {review.reviewerId ? (
                        <Link
                          href={`/profile/${review.reviewerId}`}
                          className="w-20 h-20 rounded-full bg-white border border-neutral-200 flex items-center justify-center overflow-hidden text-sm font-semibold text-neutral-600 hover:shadow"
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


                      {/* REVIEWER NAME */}
{reviewerName && (
  review.reviewerId ? (
    <Link
      href={`/profile/${review.reviewerId}`}
      className="font-semibold text-base text-[#036BC3] hover:underline"
    >
      {reviewerName}
    </Link>
  ) : (
    <p className="font-semibold text-base text-[#036BC3]">
      {reviewerName}
    </p>
  )
)}

{/* STARS + DATE */}
<div className="flex items-center gap-2 mt-0.5">
  <RatingStars rating={review.rating} size="md" />
  <span className="text-neutral-500 text-sm">
    {new Date(review.createdAt).toLocaleDateString()}
  </span>
</div>


                        {safeOrderRef && (
                          <p className="text-neutral-500 text-sm mt-2">
                            Commande : {safeOrderRef}
                          </p>
                        )}

                        {safeComment && (
                          <p className="mt-2 text-neutral-800">{safeComment}</p>
                        )}
                      </div>
                    </div>
                  </div>
                )})}

                {(hasMoreReviews || reviewsQuery.isFetchingNextPage) && (
                  <div className="flex justify-center mt-4">
                    <button
                      onClick={loadMoreReviews}
                      disabled={reviewsLoading || reviewsQuery.isFetchingNextPage}
                      className="px-6 py-3 rounded-full border border-neutral-900 text-neutral-900 font-medium hover:bg-neutral-900 hover:text-white transition disabled:opacity-50"
                    >
                      {reviewsQuery.isFetchingNextPage ? "Chargement..." : "Voir plus"}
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
