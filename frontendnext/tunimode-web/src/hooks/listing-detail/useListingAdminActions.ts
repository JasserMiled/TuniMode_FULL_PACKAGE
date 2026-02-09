import { useState } from "react";
import { useRouter } from "next/navigation";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Listing } from "@/src/models/Listing";
import { listingsClient } from "@/src/services/listingsClient";
import { queryKeys } from "@/src/services/queryKeys";

type UseListingAdminActionsParams = {
  listing: Listing | undefined;
  isOwner: boolean;
};

export const useListingAdminActions = ({
  listing,
  isOwner,
}: UseListingAdminActionsParams) => {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isPermanentDeleteModalOpen, setIsPermanentDeleteModalOpen] =
    useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const deleteListingMutation = useMutation({
    mutationFn: async () => {
      if (!listing) return false;
      return listingsClient.deleteListing(listing.id);
    },
    onSuccess: (ok) => {
      if (!ok) {
        setErrorMessage("Suppression impossible pour le moment.");
        return;
      }
      if (listing) {
        queryClient.removeQueries({ queryKey: queryKeys.listing(listing.id) });
      }
      void queryClient.invalidateQueries({ queryKey: queryKeys.listings(undefined) });
      router.push("/dashboard/listings");
    },
    onError: (error) => {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Suppression impossible pour le moment."
      );
    },
  });

  const deleteListingPermanentlyMutation = useMutation({
    mutationFn: async () => {
      if (!listing) return false;
      return listingsClient.deleteListingPermanently(listing.id);
    },
    onSuccess: (ok) => {
      if (!ok) {
        setErrorMessage("Suppression définitive impossible pour le moment.");
        return;
      }
      if (listing) {
        queryClient.removeQueries({ queryKey: queryKeys.listing(listing.id) });
      }
      void queryClient.invalidateQueries({ queryKey: queryKeys.listings(undefined) });
      router.push("/dashboard/listings");
    },
    onError: (error) => {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Suppression définitive impossible pour le moment."
      );
    },
  });

  const republishListingMutation = useMutation({
    mutationFn: async () => {
      if (!listing) return false;
      return listingsClient.updateListing({ id: listing.id, status: "active" });
    },
    onSuccess: (ok) => {
      if (!ok) {
        setErrorMessage("Republication impossible pour le moment.");
        return;
      }
      if (listing) {
        void queryClient.invalidateQueries({ queryKey: queryKeys.listing(listing.id) });
      }
      void queryClient.invalidateQueries({ queryKey: queryKeys.listings(undefined) });
    },
    onError: (error) => {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Republication impossible pour le moment."
      );
    },
  });

  const handleDeleteListing = () => {
    if (!listing || !isOwner) return;
    const confirmed = window.confirm(
      "Voulez-vous vraiment supprimer cette annonce ?"
    );
    if (!confirmed) return;
    setErrorMessage(null);
    deleteListingMutation.mutate();
  };

  const handlePermanentDeleteListing = () => {
    if (!listing || !isOwner) return;
    setErrorMessage(null);
    setIsPermanentDeleteModalOpen(false);
    deleteListingPermanentlyMutation.mutate();
  };

  const handleRepublishListing = () => {
    if (!listing || !isOwner) return;
    setErrorMessage(null);
    republishListingMutation.mutate();
  };

  return {
    isEditModalOpen,
    openEditModal: () => setIsEditModalOpen(true),
    closeEditModal: () => setIsEditModalOpen(false),
    isPermanentDeleteModalOpen,
    openPermanentDeleteModal: () => setIsPermanentDeleteModalOpen(true),
    closePermanentDeleteModal: () => setIsPermanentDeleteModalOpen(false),
    handleDeleteListing,
    handlePermanentDeleteListing,
    isDeleting: deleteListingMutation.isPending,
    isPermanentDeleting: deleteListingPermanentlyMutation.isPending,
    isRepublishing: republishListingMutation.isPending,
    handleRepublishListing,
    errorMessage,
    clearError: () => setErrorMessage(null),
  };
};
