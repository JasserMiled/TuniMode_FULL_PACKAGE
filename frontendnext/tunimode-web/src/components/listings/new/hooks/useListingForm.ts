"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { Listing } from "@/src/models/Listing";
import type { ListingFormValues } from "@/src/components/listings/new/domain/listing";

const defaultValues: ListingFormValues = {
  title: "",
  description: "",
  price: "",
  condition: "neuf",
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

export const useListingForm = ({ open, listing }: UseListingFormArgs) => {
  const [values, setValues] = useState<ListingFormValues>(defaultValues);
  const [colorNames, setColorNames] = useState<string[]>([]);

  const isEditMode = useMemo(() => Boolean(listing), [listing]);

  useEffect(() => {
    if (!open) return;

    if (listing) {
      const imagesByColor = new Map<
        number | null,
        { urls: Set<string>; list: ListingFormValues["images"] }
      >();
      const variantColorIds = new Set<number>();
      const variantSizes = new Set<string>();
listing.variants?.forEach((variant) => {
  console.log("DEBUG VARIANT SIZE", variant.size, typeof variant.size);
});


      listing.variants?.forEach((variant) => {
        const colorKey = variant.color?.id ?? null;
        if (colorKey !== null) {
          variantColorIds.add(colorKey);
        }
const size =
  typeof variant.size === "string"
    ? variant.size
    : variant.size?.value ?? variant.size?.name;

if (size) {
  variantSizes.add(size);
}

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

      const variantImages = Array.from(imagesByColor.values()).flatMap(
        (bucket) => bucket.list
      );

      const colorIds =
        listing.colors?.length
          ? listing.colors.map((color) => color.id)
          : Array.from(variantColorIds.values());

      const sizes =
        listing.sizes?.length
          ? listing.sizes
          : Array.from(variantSizes.values());

      const normalizedSizes = Array.from(
        new Set(
          sizes
            .map((size) => size?.toString().trim())
            .filter((size): size is string => Boolean(size))
        )
      );

      const normalizedColorIds = Array.from(
        new Set(
          colorIds.filter(
            (colorId): colorId is number =>
              Number.isFinite(colorId) && colorId > 0
          )
        )
      );

      const collectedColorNames = new Set<string>();
      listing.colors?.forEach((color) => {
        const name = color.name?.trim();
        if (name) collectedColorNames.add(name);
      });
      listing.variants?.forEach((variant) => {
        const name = variant.color?.name?.trim();
        if (name) collectedColorNames.add(name);
      });

      const fallbackImages =
        variantImages.length > 0
          ? []
          : Array.from(
              new Set([...(listing.imageUrls ?? []), listing.imageUrl].filter(Boolean))
            ).map((url, index) => ({
              url,
              color: colorIds[0] ?? null,
              sort_order: index,
            }));

      const images = variantImages.length > 0 ? variantImages : fallbackImages;

      setValues({
        title: listing.title ?? "",
        description: listing.description ?? "",
        price: listing.price ? String(listing.price) : "",
        condition: listing.condition ?? "neuf",
        acceptOffers: Boolean(listing.acceptOffers ?? true),
        categoryId: listing.categoryId ?? null,
        sizes: normalizedSizes,
        colors: normalizedColorIds,
        images,
        selectedColor: normalizedColorIds[0] ?? null,
      });
      setColorNames(Array.from(collectedColorNames.values()));
    } else {
      setValues(defaultValues);
      setColorNames([]);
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
    colorNames,
  };
};
