import ListingMediaGallery from "@/src/components/listing-detail/ListingMediaGallery";

type ListingGallerySectionProps = {
  images: string[];
  selectedImage: string | null;
  onSelectImage: (image: string | null) => void;
  onOpenLightbox: (image?: string | null) => void;
  title: string;
};

export default function ListingGallerySection({
  images,
  selectedImage,
  onSelectImage,
  onOpenLightbox,
  title,
}: ListingGallerySectionProps) {
  return (
    <div className="mt-12">
      <ListingMediaGallery
        images={images}
        selectedImage={selectedImage}
        onSelectImage={onSelectImage}
        onOpenLightbox={onOpenLightbox}
        title={title}
      />
    </div>
  );
}
