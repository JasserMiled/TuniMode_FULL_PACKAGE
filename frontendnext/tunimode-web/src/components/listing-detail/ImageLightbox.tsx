import React from "react";

type ImageLightboxProps = {
  isOpen: boolean;
  image: string | null;
  alt: string;
  onClose: () => void;
};

export default function ImageLightbox({
  isOpen,
  image,
  alt,
  onClose,
}: ImageLightboxProps) {
  if (!isOpen || !image) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center"
      onClick={onClose}
    >
      <div
        className="relative max-w-5xl max-h-[90vh] p-4"
        onClick={(event) => event.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute -top-10 right-0 text-white text-3xl font-bold"
          aria-label="Fermer l'aperçu"
        >
          ×
        </button>

        <img
          src={image}
          alt={alt}
          className="max-w-full max-h-[90vh] object-contain rounded-xl"
        />
      </div>
    </div>
  );
}
