import { FaHeart } from "react-icons/fa";
import ListingInfoPanel from "@/src/components/listing-detail/ListingInfoPanel";

type ListingInfoSectionProps = {
  safeTitle: string;
  price: number;
  safeReference: string;
  safeCondition: string;
  safeSizes: string;
  safeColors: string;
  safeGender: string;
  safeCity: string;
  safeDescription: string;
  hasDescription: boolean;
  showFullDescription: boolean;
  shippingEnabled: boolean;
  shippingPrice: number | null;
  freeShippingThreshold: number | null;
  onToggleDescription: () => void;
  onToggleFavoriteListing: () => void;
  isFavoriteListing: boolean;
};

export default function ListingInfoSection({
  safeTitle,
  price,
  safeReference,
  safeCondition,
  safeSizes,
  safeColors,
  safeGender,
  safeCity,
  safeDescription,
  hasDescription,
  showFullDescription,
  shippingEnabled,
  shippingPrice,
  freeShippingThreshold,
  onToggleDescription,
  onToggleFavoriteListing,
  isFavoriteListing,
}: ListingInfoSectionProps) {
  return (
    <>
      <button
        onClick={onToggleFavoriteListing}
        className="absolute top-4 right-4 transition transform hover:scale-110"
        aria-label="Favori article"
      >
        <FaHeart
          size={26}
          className={`transition ${
            isFavoriteListing
              ? "text-red-600 scale-110"
              : "text-gray-200 hover:text-gray-600"
          }`}
        />
      </button>

      <ListingInfoPanel
        title={safeTitle}
        price={price}
        reference={safeReference}
        condition={safeCondition}
        sizes={safeSizes}
        colors={safeColors}
        gender={safeGender}
        city={safeCity}
        description={safeDescription}
        hasDescription={hasDescription}
        showFullDescription={showFullDescription}
        shippingEnabled={shippingEnabled}
        shippingPrice={shippingPrice}
        freeShippingThreshold={freeShippingThreshold}
        onToggleDescription={onToggleDescription}
      />
    </>
  );
}
