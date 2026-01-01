"use client";

import { useCallback, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import type { Listing } from "@/src/models/Listing";
import { listingsClient } from "@/src/services/listingsClient";
import {
  buildListingFormVariants,
  normalizePayload,
  type ListingFormValues,
} from "@/src/components/listings/new/domain/listing";

type UseSubmitListingArgs = {
  listing?: Listing | null;
  onSuccess?: () => void;
};

export const useSubmitListing = ({ listing, onSuccess }: UseSubmitListingArgs) => {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const isEditMode = useMemo(() => Boolean(listing), [listing]);

  const submit = useCallback(
    async (values: ListingFormValues) => {
      setLoading(true);
      setError(null);
      setSuccessMessage(null);

      const existingVariants = listing?.variants?.map((variant) => ({
        id: variant.id,
        size: variant.size ?? null,
        color: variant.color?.id ?? null,
      }));

      const variants = buildListingFormVariants(
        existingVariants,
        values.sizes,
        values.colors
      );
      const payload = normalizePayload(values, variants);

      const ok = isEditMode && listing
        ? await listingsClient.updateListing({
            id: listing.id,
            title: payload.title,
            description: payload.description,
            price: payload.price,
            deliveryPrice: payload.deliveryPrice,
            sizes: payload.sizes,
            colors: payload.colors,
            condition: payload.condition,
            categoryId: payload.categoryId ?? undefined,
            cityId: payload.cityId,
            images: payload.images,
            deliveryAvailable: payload.deliveryAvailable,
            pickupOnSite: payload.pickupOnSite,
            acceptOffers: payload.acceptOffers,
            ...(listing.isDeleted ? { status: "active" as const } : {}),
          })
        : await listingsClient.createListing({
            title: payload.title,
            description: payload.description,
            price: payload.price,
            deliveryPrice: payload.deliveryPrice,
            sizes: payload.sizes,
            colors: payload.colors,
            condition: payload.condition,
            categoryId: payload.categoryId ?? undefined,
            cityId: payload.cityId,
            images: payload.images,
            deliveryAvailable: payload.deliveryAvailable,
            pickupOnSite: payload.pickupOnSite,
            acceptOffers: payload.acceptOffers,
          });

      if (!ok) {
        setError(
          isEditMode
            ? "La mise à jour de l'annonce a échoué."
            : "La création de l'annonce a échoué."
        );
        setLoading(false);
        return false;
      }

      const message = isEditMode
        ? "Annonce mise à jour avec succès."
        : "Annonce créée avec succès.";
      setSuccessMessage(message);
      setLoading(false);

      if (onSuccess) {
        onSuccess();
      } else if (!isEditMode) {
        router.push("/dashboard/listings");
      }

      return true;
    },
    [isEditMode, listing, onSuccess, router]
  );

  const clearStatus = useCallback(() => {
    setError(null);
    setSuccessMessage(null);
  }, []);

  return {
    submit,
    loading,
    successMessage,
    error,
    clearStatus,
  };
};
