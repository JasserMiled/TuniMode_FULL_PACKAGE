import React from "react";

type ListingMediaGalleryProps = {
  images: string[];
  selectedImage: string | null;
  onSelectImage: (image: string) => void;
  onOpenLightbox: (image: string | null) => void;
  title: string;
};

export default function ListingMediaGallery({
  images,
  selectedImage,
  onSelectImage,
  onOpenLightbox,
  title,
}: ListingMediaGalleryProps) {
  const mainImage = selectedImage || "/placeholder-listing.svg";

  return (
    <div className="bg-gray-50 p-4 rounded-2xl shadow-md hover:shadow-lg transition border border-gray-200 space-y-4 self-start min-h-[650px] mt-3">
      <div
        className="rounded-xl overflow-hidden bg-transparent cursor-zoom-in border border-gray-300"
        onClick={() => onOpenLightbox(selectedImage)}
      >
        <img
          src={mainImage}
          alt={title || "Annonce"}
          className="w-full h-[520px] object-contain bg-transparent"
        />
      </div>

      <div className="flex gap-4 mt-2">
        {images.map((img, index) => (
          <button
            key={img}
            onClick={() => onSelectImage(img)}
            className={`w-24 h-24 border-2 rounded-xl overflow-hidden transition ${
              selectedImage === img
                ? "border-blue-600"
                : "border-neutral-300 hover:border-neutral-400"
            }`}
            aria-label={`Voir l'image ${index + 1}`}
          >
            <img
              src={img}
              alt={`Miniature de ${title || "l'annonce"} ${index + 1}`}
              className="w-full h-full object-cover"
            />
          </button>
        ))}
      </div>
    </div>
  );
}
