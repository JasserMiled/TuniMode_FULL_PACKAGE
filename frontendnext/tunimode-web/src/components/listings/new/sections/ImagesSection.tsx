"use client";

import ImageUploader from "@/src/components/ImageUploader";
import type { ListingColorImageInput } from "@/src/components/listings/new/domain/listing";

type ImagesSectionProps = {
  images: ListingColorImageInput[];
  selectedColorLabel: string | null;
  hasSelectedColor: boolean;
  uploading: boolean;
  uploadError: string | null;
  onUpload: (file: File) => void;
  onRemove: (url: string) => void;
};

export default function ImagesSection({
  images,
  selectedColorLabel,
  hasSelectedColor,
  uploading,
  uploadError,
  onUpload,
  onRemove,
}: ImagesSectionProps) {
  return (
    <div className="flex justify-center">
      <div className="w-full max-w-md space-y-2">
        <label className="text-sm font-medium text-neutral-700 block text-center">
          Images {selectedColorLabel ? `• ${selectedColorLabel}` : ""}
        </label>

        {hasSelectedColor ? (
          <ImageUploader onUpload={onUpload} loading={uploading} />
        ) : (
          <div className="border border-dashed border-neutral-300 rounded-lg p-4 text-center text-sm text-neutral-500">
            Sélectionnez une couleur pour ajouter des images.
          </div>
        )}

        <p className="text-xs text-neutral-500 text-center">
          Jusqu&apos;à 10 images. Utilisez le même téléversement que pour la photo de profil.
        </p>

        {uploadError && <p className="text-xs text-red-600 text-center">{uploadError}</p>}

        {images.length > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {images.map((image) => (
              <div
                key={`${image.color ?? "unique"}-${image.url}`}
                className="relative border rounded-lg overflow-hidden bg-neutral-100"
              >
                <img
                  src={image.url}
                  alt="Aperçu de l'annonce"
                  className="w-full h-32 object-cover"
                />
                <button
                  type="button"
                  onClick={() => onRemove(image.url)}
                  className="absolute top-2 right-2 bg-black/60 text-white text-xs px-2 py-1 rounded"
                >
                  Retirer
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
