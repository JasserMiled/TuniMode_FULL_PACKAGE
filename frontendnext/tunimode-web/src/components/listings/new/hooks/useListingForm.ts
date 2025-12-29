"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { Listing } from "@/src/models/Listing";
import type { ListingFormValues } from "@/src/components/listings/new/domain/listing";

const defaultValues: ListingFormValues = {
  title: "",
  description: "",
  price: "",
  cityId: null,
  condition: "neuf",
  deliveryAvailable: false,
  pickupOnSite: true,
  acceptOffers: true,
  categoryId: null,
  sizes: [],
  colors: [],
  imageUrls: [],
};

type UseListingFormArgs = {
  open: boolean;
  listing?: Listing | null;
};

const getListingCityId = (listing?: Listing | null) => {
  const listingWithCityId = listing as Listing & { cityId?: number | null };
  return listingWithCityId?.cityId ?? null;
};

export const useListingForm = ({ open, listing }: UseListingFormArgs) => {
  const [values, setValues] = useState<ListingFormValues>(defaultValues);

  const isEditMode = useMemo(() => Boolean(listing), [listing]);

  useEffect(() => {
    if (!open) return;

    if (listing) {
      setValues({
        title: listing.title ?? "",
        description: listing.description ?? "",
        price: listing.price ? String(listing.price) : "",
        cityId: getListingCityId(listing),
        condition: listing.condition ?? "neuf",
        deliveryAvailable: Boolean(listing.deliveryAvailable),
        pickupOnSite: Boolean(listing.pickupOnSite ?? true),
        acceptOffers: Boolean(listing.acceptOffers ?? true),
        categoryId: listing.categoryId ?? null,
        sizes: listing.sizes ?? [],
        colors: listing.colors ?? [],
        imageUrls: listing.imageUrls ?? [],
      });
    } else {
      setValues(defaultValues);
    }
  }, [listing, open]);

  const resetForm = useCallback(() => {
    setValues(defaultValues);
  }, []);

  const updateField = useCallback(
    <Key extends keyof ListingFormValues>(field: Key, value: ListingFormValues[Key]) => {
      setValues((prev) => ({
        ...prev,
        [field]: value,
      }));
    },
    []
  );

  return {
    values,
    isEditMode,
    resetForm,
    updateField,
    setValues,
  };
};
