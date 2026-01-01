"use client";

import { FormEvent, useCallback, useEffect, useMemo } from "react";
import type { Listing } from "@/src/models/Listing";
import { useListingForm } from "@/src/components/listings/new/hooks/useListingForm";
import { useListingLookups } from "@/src/components/listings/new/hooks/useListingLookups";
import { useListingImages } from "@/src/components/listings/new/hooks/useListingImages";
import { useListingValidation } from "@/src/components/listings/new/hooks/useListingValidation";
import { useSubmitListing } from "@/src/components/listings/new/hooks/useSubmitListing";
import BasicInfoSection from "@/src/components/listings/new/sections/BasicInfoSection";
import CategorySection from "@/src/components/listings/new/sections/CategorySection";
import SizesSection from "@/src/components/listings/new/sections/SizesSection";
import ColorsSection from "@/src/components/listings/new/sections/ColorsSection";
import DescriptionSection from "@/src/components/listings/new/sections/DescriptionSection";
import DeliverySection from "@/src/components/listings/new/sections/DeliverySection";
import ImagesSection from "@/src/components/listings/new/sections/ImagesSection";
import VariantSelector from "@/src/components/listings/new/sections/VariantSelector";

type NewListingFormProps = {
  open: boolean;
  listing?: Listing | null;
  onClose: () => void;
  onSuccess?: () => void;
  isEditMode: boolean;
};

export default function NewListingForm({
  open,
  listing,
  onClose,
  onSuccess,
  isEditMode,
}: NewListingFormProps) {
  const { values, resetForm, updateField } = useListingForm({ open, listing });
 const { cityOptions, colorOptions, sizeOptions, loading, errors } = useListingLookups({
    open,
    categoryId: values.categoryId,
    colors: values.colors,
    sizes: values.sizes,
    cityId: values.cityId,
    listingCityName: listing?.city,
    onColorsChange: (colors) => updateField("colors", colors),
    onSizesChange: (sizes) => updateField("sizes", sizes),
    onCityIdChange: (cityId) => updateField("cityId", cityId),
  });
  useEffect(() => {
    if (values.colors.length === 0) {
      if (values.selectedColor !== null) {
        updateField("selectedColor", null);
      }
      return;
    }

    const stillValid = values.selectedColor
      ? values.colors.includes(values.selectedColor)
      : false;
    if (!stillValid) {
      updateField("selectedColor", values.colors[0]);
    }
  }, [updateField, values.colors, values.selectedColor]);

  useEffect(() => {
    const colorSet = new Set(values.colors);
    const filteredImages = values.images.filter((image) => {
      if (image.color === null) {
        return values.colors.length === 0;
      }
      return colorSet.has(image.color);
    });
    if (filteredImages.length !== values.images.length) {
      updateField("images", filteredImages);
    }
  }, [updateField, values.colors, values.images]);

  const selectedColors = useMemo(
    () => colorOptions.filter((color) => values.colors.includes(color.id)),
    [colorOptions, values.colors]
  );
  const selectedColorLabel =
    colorOptions.find((color) => color.id === values.selectedColor)?.name ?? null;

  const { error: validationError, validate, clearError } = useListingValidation();
  const {
    submit,
    loading: submitting,
    successMessage,
    error: submitError,
    clearStatus,
  } = useSubmitListing({ listing, onSuccess });

 

  const {
    uploading,
    error: uploadError,
    handleImageUpload,
    handleRemoveImage,
    selectedImages,
  } = useListingImages({
    images: values.images,
    selectedColor: values.selectedColor,
    onChange: (images) => updateField("images", images),
  });

  const handleToggleSize = useCallback(
    (size: string) => {
      const updated = values.sizes.includes(size)
        ? values.sizes.filter((entry) => entry !== size)
        : [...values.sizes, size];
      updateField("sizes", updated);
    },
    [updateField, values.sizes]
  );

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    clearError();
    clearStatus();

    if (!validate(values)) {
      return;
    }

    const ok = await submit(values);
    if (ok) {
      resetForm();
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <BasicInfoSection
          title={values.title}
          price={values.price}
          condition={values.condition}
          cityId={values.cityId}
          cityOptions={cityOptions}
          citiesLoading={loading.cities}
          citiesError={errors.cities}
          onTitleChange={(value) => updateField("title", value)}
          onPriceChange={(value) => updateField("price", value)}
          onConditionChange={(value) => updateField("condition", value)}
          onCityChange={(value) => updateField("cityId", value)}
        />
      </div>

      <CategorySection
        categoryId={values.categoryId}
        onChange={(value) => updateField("categoryId", value)}
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <SizesSection
          sizes={values.sizes}
          sizeOptions={sizeOptions}
          loading={loading.sizes}
          error={errors.sizes}
          onToggleSize={handleToggleSize}
        />
        <ColorsSection
          colors={values.colors}
          colorOptions={colorOptions}
          loading={loading.colors}
          error={errors.colors}
          onChange={(value) => updateField("colors", value)}
        />
      </div>

      <DescriptionSection
        description={values.description}
        onChange={(value) => updateField("description", value)}
      />

      <DeliverySection
        deliveryAvailable={values.deliveryAvailable}
        deliveryPrice={values.deliveryPrice}
        pickupOnSite={values.pickupOnSite}
        acceptOffers={values.acceptOffers}
        onDeliveryChange={(value) => updateField("deliveryAvailable", value)}
        onDeliveryPriceChange={(value) => updateField("deliveryPrice", value)}
        onPickupChange={(value) => updateField("pickupOnSite", value)}
        onAcceptOffersChange={(value) => updateField("acceptOffers", value)}
      />

      <VariantSelector
        colors={selectedColors}
        selectedColor={values.selectedColor}
        onSelect={(color) => updateField("selectedColor", color)}
      />

      <ImagesSection
        images={selectedImages}
        selectedColorLabel={selectedColorLabel}
        hasSelectedColor={Boolean(values.selectedColor)}
        uploading={uploading}
        uploadError={uploadError}
        onUpload={handleImageUpload}
        onRemove={handleRemoveImage}
      />

      {validationError && <p className="text-red-600 text-sm">{validationError}</p>}
      {submitError && <p className="text-red-600 text-sm">{submitError}</p>}
      {successMessage && <p className="text-green-600 text-sm">{successMessage}</p>}

      <div className="flex justify-center items-center gap-4">
        <button
          type="submit"
          disabled={submitting}
          className="px-5 py-2 bg-[#660033] text-white rounded-md font-semibold disabled:opacity-60"
        >
          {submitting
            ? isEditMode
              ? "Mise à jour..."
              : "Publication..."
            : isEditMode
              ? "Mettre à jour l'annonce"
              : "Publier l'annonce"}
        </button>
        <button
          type="button"
          onClick={() => {
            onClose();
            resetForm();
            clearError();
            clearStatus();
          }}
          className="px-5 py-2 border border-[#660033] text-[#660033] rounded-md"
        >
          Annuler
        </button>
      </div>
    </form>
  );
}
