"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import AppHeader from "@/src/components/AppHeader";
import { useAuth } from "@/src/context/AuthContext";
import { useUserProfile } from "./hooks/useUserProfile";
import { useUserListings } from "./hooks/useUserListings";
import { useUserReviews } from "./hooks/useUserReviews";
import { ProfileHeader } from "./components/ProfileHeader";
import { ProfileDescription } from "./components/ProfileDescription";
import { ProfileTabs, type ProfileTab } from "./components/ProfileTabs";
import { ListingsSection } from "./components/ListingsSection";
import { ReviewsSection } from "./components/ReviewsSection";

export default function ProfilePage() {
  const params = useParams<{ id: string }>();
  const { user: currentUser } = useAuth();

  const profileId = Number(params?.id);
  const userId = Number.isNaN(profileId) ? null : profileId;

  const { user, isLoading: profileLoading, errorMessage: profileErrorMessage } =
    useUserProfile(userId);

  const isSellerProfile = user?.role === "seller";
  const isCurrentUser =
  currentUser?.id != null &&
  String(currentUser.id) === String(userId);

  const listingsState = useUserListings(userId, isSellerProfile);
  const reviewsState = useUserReviews(userId);

  // Keep the active tab derived from the profile role without effect-driven resets.
  const [selectedTab, setSelectedTab] = useState<ProfileTab | null>(null);
  const activeTab: ProfileTab = isSellerProfile
    ? selectedTab ?? "annonces"
    : "avis";
  const handleTabChange = (tab: ProfileTab) => setSelectedTab(tab);

  return (
    <main className="bg-background text-foreground min-h-screen">
      <AppHeader />

      <div className="max-w-6xl mx-auto px-4 py-6 space-y-6">
        {profileErrorMessage && (
          <p className="text-red-600">{profileErrorMessage}</p>
        )}
        {profileLoading && <p className="text-neutral-600">Chargement...</p>}

        {user && (
          <ProfileHeader
            user={user}
            isCurrentUser={isCurrentUser}
            fallbackReviewsCount={reviewsState.reviews.length}
          />
        )}

        <ProfileDescription description={user?.description} />

        <ProfileTabs
          activeTab={activeTab}
          onChange={handleTabChange}
          showListingsTab={isSellerProfile}
        />

        {isSellerProfile && activeTab === "annonces" && (
          <ListingsSection
            listings={listingsState.listings}
            isLoading={listingsState.isLoading}
            hasMore={listingsState.hasMore}
            isLoadingMore={listingsState.isLoadingMore}
            onLoadMore={listingsState.loadMore}
          />
        )}

        {activeTab === "avis" && (
          <div className="space-y-4">
            <ReviewsSection
              reviews={reviewsState.reviews}
              isLoading={reviewsState.isLoading}
              hasMore={reviewsState.hasMore}
              isLoadingMore={reviewsState.isLoadingMore}
              onLoadMore={reviewsState.loadMore}
            />
          </div>
        )}
      </div>
    </main>
  );
}
