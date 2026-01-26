import RatingStars from "@/src/components/RatingStars";
import UserRatingLink from "@/src/components/UserRatingLink";

type OfferSellerInfoProps = {
  sellerUserId: number;
  safeSellerName: string;
  sellerRating: number;
  sellerReviewsCount: number;
};

const OfferSellerInfo = ({
  sellerUserId,
  safeSellerName,
  sellerRating,
  sellerReviewsCount,
}: OfferSellerInfoProps) => (
  <div className="flex items-center gap-2 flex-wrap">
    <span className="text-gray-600">Vendeur :</span>
    <UserRatingLink
      userId={sellerUserId}
      fallbackName={safeSellerName}
      className="font-medium text-[#036BC3]"
    />
    {sellerReviewsCount > 0 && (
      <>
        <RatingStars rating={sellerRating} size="sm" />
        <span className="text-xs text-gray-500">({sellerReviewsCount} avis)</span>
      </>
    )}
  </div>
);

export default OfferSellerInfo;
