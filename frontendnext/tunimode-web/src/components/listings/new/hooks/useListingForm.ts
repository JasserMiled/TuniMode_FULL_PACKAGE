"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { Listing } from "@/src/models/Listing";
import type { ListingFormValues } from "@/src/components/listings/new/domain/listing";

const defaultValues: ListingFormValues = {
  title: "",
  description: "",
  price: "",
  deliveryPrice: "0",
  cityId: null,
  condition: "neuf",
  deliveryAvailable: false,
  pickupOnSite: true,
  acceptOffers: true,
  categoryId: null,
  sizes: [],
  colors: [],
  images: [],
  selectedColor: null,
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
      const imagesByColor = new Map<number | null, { urls: Set<string>; list: ListingFormValues["images"] }>();
      listing.variants?.forEach((variant) => {
        const colorKey = variant.color?.id ?? null;
        const bucket =
          imagesByColor.get(colorKey) ?? { urls: new Set<string>(), list: [] };

        (variant.images ?? []).forEach((url) => {
          if (bucket.urls.has(url)) return;
          bucket.urls.add(url);
          bucket.list.push({
            url,
            color: colorKey,
            sort_order: bucket.list.length,
          });
        });

        imagesByColor.set(colorKey, bucket);
      });

      const images = Array.from(imagesByColor.values()).flatMap((bucket) => bucket.list);

      const colorIds = listing.colors?.map((color) => color.id) ?? [];

      setValues({
        title: listing.title ?? "",
        description: listing.description ?? "",
        price: listing.price ? String(listing.price) : "",
        deliveryPrice: String(listing.deliveryPrice ?? 0),
        cityId: getListingCityId(listing),
        condition: listing.condition ?? "neuf",
        deliveryAvailable: Boolean(listing.deliveryAvailable),
        pickupOnSite: Boolean(listing.pickupOnSite ?? true),
        acceptOffers: Boolean(listing.acceptOffers ?? true),
        categoryId: listing.categoryId ?? null,
        sizes: listing.sizes ?? [],
        colors: colorIds,
        images,
        selectedColor: colorIds[0] ?? null,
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
