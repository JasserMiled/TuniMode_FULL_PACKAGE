"use client";

import ImageUploader from "@/src/components/ImageUploader";

type ImagesSectionProps = {
  imageUrls: string[];
  uploading: boolean;
  uploadError: string | null;
  onUpload: (file: File) => void;
  onRemove: (url: string) => void;
};

export default function ImagesSection({
  imageUrls,
  uploading,
  uploadError,
  onUpload,
  onRemove,
}: ImagesSectionProps) {
  return (
    <div className="flex justify-center">
      <div className="w-full max-w-md space-y-2">
        <label className="text-sm font-medium text-neutral-700 block text-center">
          Images
        </label>

        <ImageUploader onUpload={onUpload} loading={uploading} />

        <p className="text-xs text-neutral-500 text-center">
          Jusqu&apos;à 10 images. Utilisez le même téléversement que pour la photo de profil.
        </p>

        {uploadError && <p className="text-xs text-red-600 text-center">{uploadError}</p>}

        {imageUrls.length > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {imageUrls.map((url) => (
              <div
                key={url}
                className="relative border rounded-lg overflow-hidden bg-neutral-100"
              >
                <img src={url} alt="Aperçu de l'annonce" className="w-full h-32 object-cover" />
                <button
                  type="button"
                  onClick={() => onRemove(url)}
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
