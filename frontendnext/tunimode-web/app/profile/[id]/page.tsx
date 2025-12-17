"use client";

import { useEffect, useMemo, useState } from "react";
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


export default function ProfilePage() {
  const params = useParams<{id: string }>();
  const { user: currentUser } = useAuth();


  const userId = Number(params?.id);

  const [user, setUser] = useState<User | null>(null);
  const [listings, setListings] = useState<Listing[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [activeTab, setActiveTab] = useState<"annonces" | "avis">("annonces");
  const [error, setError] = useState<string | null>(null);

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

useEffect(() => {
  if (!userId || !user) return;

  if (user.role === "seller") {
    ApiService.fetchUserListings(userId)
      .then(setListings)
      .catch(() => setListings([]));
  } else {
    setListings([]);
  }

  ApiService.fetchUserReviews(userId)
    .then(setReviews)
    .catch(() => setReviews([]));
}, [userId, user]);

useEffect(() => {
  setActiveTab("avis");
}, [userId]);

console.log("REVIEWS =", reviews);
console.log("ACTIVE TAB =", activeTab);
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
              reviewsCount={reviews.length}
              address={user.address}
              avatarSize={80}
              padding="p-5"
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
            {listings.length === 0 ? (
              <p className="text-neutral-500 py-6">
                Cet utilisateur n'a pas encore publié d'annonce.
              </p>
            ) : (
              <ListingsGrid
                listings={listings}
                columns={{ base: 2, sm: 3, md: 4, lg: 5 }}
                rows={{ base: 2, sm: 2, md: 2, lg: 2 }}
              />
            )}
          </>
        )}

        {activeTab === "avis" && (
          <div className="space-y-4">
            {reviews.length === 0 ? (
              <p className="text-neutral-500 text-center">
                Cet utilisateur n’a pas encore reçu d’avis.
              </p>
            ) : (
              reviews.map((review) => (
                <div key={review.id} className="bg-gray-100 rounded-xl p-4 shadow-md">
                  <div className="flex items-center gap-2">
                    <RatingStars rating={review.rating} size="md" />

                    <span className="text-neutral-500 text-sm">
                      {new Date(review.createdAt).toLocaleDateString()}
                    </span>
                  </div>

                  {review.orderReference && (
                    <p className="text-neutral-500 text-sm">
                      Commande : {review.orderReference}
                    </p>
                  )}

                  {review.comment && (
                    <p className="mt-2 text-neutral-800">{review.comment}</p>
                  )}

                  {review.reviewerName && (
                    <p className="mt-1 text-neutral-500 text-sm">— {review.reviewerName}</p>
                  )}
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </main>
  );
}
