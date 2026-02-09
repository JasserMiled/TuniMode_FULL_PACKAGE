"use client";

import { useCallback, useEffect } from "react";
import type { Listing } from "@/src/models/Listing";
import { useAuth } from "@/src/context/AuthContext";
import { useListingForm } from "@/src/components/listings/new/hooks/useListingForm";
import { useListingLookups } from "@/src/components/listings/new/hooks/useListingLookups";
import { useListingImages } from "@/src/components/listings/new/hooks/useListingImages";
import { useListingValidation } from "@/src/components/listings/new/hooks/useListingValidation";
import { useSubmitListing } from "@/src/components/listings/new/hooks/useSubmitListing";
import { useListingFulfillmentGuard } from "@/src/components/listings/new/hooks/useListingFulfillmentGuard";
import { useListingColorSync } from "@/src/components/listings/new/hooks/useListingColorSync";
import { useListingSubmitFlow } from "@/src/components/listings/new/hooks/useListingSubmitFlow";
import { toggleSizeSelection } from "@/src/components/listings/new/domain/sizes";
import BasicInfoSection from "@/src/components/listings/new/sections/BasicInfoSection";
import CategorySection from "@/src/components/listings/new/sections/CategorySection";
import SizesSection from "@/src/components/listings/new/sections/SizesSection";
import ColorsSection from "@/src/components/listings/new/sections/ColorsSection";
import DescriptionSection from "@/src/components/listings/new/sections/DescriptionSection";
import ListingOptionsSection from "@/src/components/listings/new/sections/ListingOptionsSection";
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
  const { user } = useAuth();
  const { values, resetForm, updateField, colorNames } = useListingForm({ open, listing });
  const handleSizesChange = useCallback(
  (sizes: string[]) => {
    // En mode édition: si on a déjà des tailles (venues du listing), ne pas les écraser
    if (isEditMode && values.sizes.length > 0) return;

    updateField("sizes", sizes);
  },
  [isEditMode, updateField, values.sizes]
);

  const { colorOptions, sizeOptions, loading, errors } = useListingLookups({
    open,
    categoryId: values.categoryId,
    colors: values.colors,
    colorNames,
    sizes: values.sizes,
    onColorsChange: (colors) => updateField("colors", colors),
onSizesChange: handleSizesChange,
  });
  const { hasFulfillmentConfig, configurationError, setConfigurationError, clearConfigurationError } =
    useListingFulfillmentGuard({ user });
  const { selectedColors, selectedColorLabel } = useListingColorSync({
    colors: values.colors,
    selectedColor: values.selectedColor,
    images: values.images,
    colorOptions,
    onSelectedColorChange: (color) => updateField("selectedColor", color),
    onImagesChange: (images) => updateField("images", images),
  });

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
    (size: string) => updateField("sizes", toggleSizeSelection(values.sizes, size)),
    [updateField, values.sizes]
  );
  const { handleSubmit } = useListingSubmitFlow({
    values,
    hasFulfillmentConfig,
    validate,
    submit,
    resetForm,
    clearValidationError: clearError,
    clearStatus,
    setConfigurationError,
  });
useEffect(() => {
  console.log("FORM VALUES", values);
}, [values]);
  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {!hasFulfillmentConfig && (
        <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          Configurez vos options de livraison/retrait dans les paramètres du compte
          vendeur pour pouvoir publier des annonces.
        </div>
      )}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <BasicInfoSection
          title={values.title}
          price={values.price}
          condition={values.condition}
          onTitleChange={(value) => updateField("title", value)}
          onPriceChange={(value) => updateField("price", value)}
          onConditionChange={(value) => updateField("condition", value)}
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

      <ListingOptionsSection
        acceptOffers={values.acceptOffers}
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
      {configurationError && <p className="text-red-600 text-sm">{configurationError}</p>}
      {submitError && <p className="text-red-600 text-sm">{submitError}</p>}
      {successMessage && <p className="text-green-600 text-sm">{successMessage}</p>}

      <div className="flex justify-center items-center gap-4">
        <button
          type="submit"
          disabled={submitting || !hasFulfillmentConfig}
          className="px-5 py-2 bg-[#660033] text-white rounded-md font-semibold disabled:opacity-60"
        >
          {submitting
            ? isEditMode
              ? listing?.isDeleted
                ? "Republication..."
                : "Mise à jour..."
              : "Publication..."
            : isEditMode
              ? listing?.isDeleted
                ? "Republier l'annonce"
                : "Mettre à jour l'annonce"
              : "Publier l'annonce"}
        </button>
        <button
          type="button"
          onClick={() => {
            onClose();
            resetForm();
            clearError();
            clearStatus();
            clearConfigurationError();
          }}
          className="px-5 py-2 border border-[#660033] text-[#660033] rounded-md"
        >
          Annuler
        </button>
      </div>
    </form>
  );
}
